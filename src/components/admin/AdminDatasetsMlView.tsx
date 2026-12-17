import React, { useState, useEffect, useCallback } from "react";
import { Cpu, Database, RefreshCw, Info, ShieldAlert, Activity } from "lucide-react";
import { toast } from "sonner";
import { getAdminMlData, triggerRetrain } from "@/lib/admin.server";
import { hasAdminPermission } from "@/lib/admin-rbac";
import type { AdminSessionUser } from "@/lib/admin-types";
import { AdminLoadingSkeleton, ConfirmActionDialog, StatusPill } from "./AdminUi";

interface AdminDatasetsMlViewProps {
  currentAdmin: AdminSessionUser;
}

export const AdminDatasetsMlView: React.FC<AdminDatasetsMlViewProps> = ({ currentAdmin }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [retraining, setRetraining] = useState(false);
  const [confirmRetrain, setConfirmRetrain] = useState(false);

  const canOperate = hasAdminPermission(
    currentAdmin.role,
    "ml:operate",
    currentAdmin.customPermissions,
  );

  const loadMlData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminMlData();
      setData(res);
    } catch (err: any) {
      toast.error(err.message || "Failed to load ML & dataset telemetry.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMlData();
  }, [loadMlData]);

  const executeRetrain = async () => {
    setRetraining(true);
    toast.info("Running Scikit-Learn training pipeline...");
    try {
      const res = await triggerRetrain();
      if (res?.success) {
        toast.success("Model retraining completed and metrics updated.");
        await loadMlData();
      } else {
        toast.error("Model retraining did not complete.");
      }
    } catch (err: any) {
      toast.error(err.message || "Retraining pipeline error.");
    } finally {
      setRetraining(false);
      setConfirmRetrain(false);
    }
  };

  if (loading && !data) return <AdminLoadingSkeleton rows={6} />;

  const m = data?.mlMetrics;
  const evalMetrics = m?.evaluation_metrics || {};
  const accuracy = evalMetrics.accuracy ?? m?.accuracy ?? null;
  const precision = evalMetrics.precision_weighted ?? m?.precision ?? null;
  const recall = evalMetrics.recall_weighted ?? m?.recall ?? null;
  const f1 = evalMetrics.f1_weighted ?? m?.f1Score ?? null;
  const confusionMatrix: number[][] | null = evalMetrics.confusion_matrix || null;

  const catalogList = Array.isArray(data?.catalog) ? data.catalog : data?.catalog?.datasets || [];

  return (
    <div className="space-y-6">
      {/* Governance & Epistemic Notice */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-950">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
        <div>
          <span className="font-bold">ML Governance & Scope Notice: </span>
          Evaluation metrics below reflect{" "}
          <strong>synthetic validation datasets (1,200 rows)</strong> and do not represent
          real-world crime prediction accuracy or guarantee personal safety. The district-level
          XGBoost regression pipeline remains in{" "}
          <code className="font-mono font-bold">MODEL_INFERENCE_DISABLED</code> status due to
          insufficient empirical longitudinal records (N=5 paired district-years &lt; 100
          threshold).
        </div>
      </div>

      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-serif font-bold text-lg text-[#302139] flex items-center gap-2">
              <Cpu className="h-5 w-5 text-[#6D2E5B]" /> Safety Risk Ensemble Pipeline
            </h2>
            <StatusPill label={m?.model_version || "v1.0.0-rf-ensemble"} tone="plum" />
            <StatusPill label="Synthetic Benchmark" tone="warning" />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            VotingClassifier (RandomForest + GradientBoosting) • Evaluated:{" "}
            {m?.trained_at ? new Date(m.trained_at).toLocaleString() : "Baseline artifact"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadMlData}
            className="px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          {canOperate && (
            <button
              type="button"
              disabled={retraining}
              onClick={() => setConfirmRetrain(true)}
              className="px-4 py-2 rounded-xl bg-[#6D2E5B] text-white text-xs font-bold hover:bg-[#582449] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${retraining ? "animate-spin" : ""}`} />
              {retraining ? "Training..." : "Retrain Model"}
            </button>
          )}
        </div>
      </div>

      {/* Evaluation Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5">
          <span className="text-[11px] font-bold uppercase text-muted-foreground">
            Accuracy (Synthetic)
          </span>
          <p className="text-2xl font-black text-[#6D2E5B] mt-1">
            {accuracy !== null ? `${(accuracy * 100).toFixed(2)}%` : "Unavailable"}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5">
          <span className="text-[11px] font-bold uppercase text-muted-foreground">
            Weighted Precision
          </span>
          <p className="text-2xl font-black text-[#302139] mt-1">
            {precision !== null ? `${(precision * 100).toFixed(2)}%` : "Unavailable"}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5">
          <span className="text-[11px] font-bold uppercase text-muted-foreground">
            Weighted Recall
          </span>
          <p className="text-2xl font-black text-[#302139] mt-1">
            {recall !== null ? `${(recall * 100).toFixed(2)}%` : "Unavailable"}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5">
          <span className="text-[11px] font-bold uppercase text-muted-foreground">
            Weighted F1-Score
          </span>
          <p className="text-2xl font-black text-emerald-700 mt-1">
            {f1 !== null ? f1.toFixed(4) : "Unavailable"}
          </p>
        </div>
      </div>

      {/* Confusion Matrix & XGBoost Governance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5">
          <h3 className="font-serif font-bold text-sm text-[#302139] mb-3">
            Confusion Matrix (Synthetic Holdout Split)
          </h3>
          {!confusionMatrix ? (
            <p className="text-xs text-muted-foreground py-6">
              Confusion matrix not present in current metrics artifact.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-center text-xs border-collapse">
                <tbody>
                  {confusionMatrix.map((row, i) => (
                    <tr key={i}>
                      {row.map((val, j) => (
                        <td
                          key={j}
                          className={`p-3 border border-gray-200 font-mono font-bold ${
                            i === j ? "bg-[#6D2E5B]/10 text-[#6D2E5B]" : "bg-white text-gray-600"
                          }`}
                        >
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif font-bold text-sm text-[#302139] flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-700" /> XGBoost Governance Audit
            </h3>
            <StatusPill label="MODEL_INFERENCE_DISABLED" tone="danger" />
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            District-level annual violent crime regression is gated behind a minimum 100
            longitudinal district-year observation policy. Production safety scoring uses the
            calibrated deterministic rule index.
          </p>
          {data?.newsClassifierMetrics && (
            <div className="p-3 rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/10 text-xs">
              <strong>News Relevance Classifier:</strong>{" "}
              {data.newsClassifierMetrics.algorithm || "TF-IDF Linear Baseline"} • Accuracy:{" "}
              {data.newsClassifierMetrics.accuracy
                ? `${(data.newsClassifierMetrics.accuracy * 100).toFixed(1)}%`
                : "Uncalibrated"}
            </div>
          )}
        </div>
      </div>

      {/* Datasets Catalog */}
      <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5">
        <h3 className="font-serif font-bold text-base text-[#302139] mb-4 flex items-center gap-2">
          <Database className="h-4 w-4 text-[#6D2E5B]" /> Dataset Registry & Quality Metadata
        </h3>
        <div className="divide-y divide-gray-100">
          {catalogList.length === 0 ? (
            <p className="text-xs text-muted-foreground py-4">No datasets cataloged.</p>
          ) : (
            catalogList.map((item: any, idx: number) => (
              <div
                key={item.id || idx}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-bold text-[#302139]">{item.name}</span>
                  <p className="text-[11px] text-muted-foreground">
                    {item.description || item.file_path}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[11px] text-gray-600">
                    {(item.recordsCount ?? item.record_count ?? 0).toLocaleString()} records
                  </span>
                  <StatusPill label={item.status || item.file_format || "INDEXED"} tone="success" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Training Runs & Recent Inference Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5">
          <h3 className="font-serif font-bold text-sm text-[#302139] mb-3 flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#6D2E5B]" /> Training Job History
          </h3>
          {(data?.trainingRuns || []).length === 0 ? (
            <p className="text-xs text-muted-foreground">No training runs recorded in database.</p>
          ) : (
            <div className="divide-y divide-gray-100 text-xs">
              {data.trainingRuns.map((run: any) => (
                <div key={run.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-[#302139]">{run.model_name}</div>
                    <div className="text-[10px] text-muted-foreground">
                      {run.model_version} • {run.algorithm}
                    </div>
                  </div>
                  <div className="text-right">
                    <StatusPill
                      label={run.status}
                      tone={run.status === "COMPLETED" ? "success" : "danger"}
                    />
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      {new Date(run.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5">
          <h3 className="font-serif font-bold text-sm text-[#302139] mb-3">
            Recent Inference Logs
          </h3>
          {(data?.predictionLogs || []).length === 0 ? (
            <p className="text-xs text-muted-foreground">No inference logs recorded yet.</p>
          ) : (
            <div className="divide-y divide-gray-100 text-xs max-h-72 overflow-y-auto">
              {data.predictionLogs.map((log: any) => (
                <div key={log.id} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-[#302139]">
                      {log.location_name || "Coordinates"} ({log.predicted_risk_level})
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      Score: {log.numerical_score} • Version: {log.model_version}
                    </div>
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmActionDialog
        open={confirmRetrain}
        title="Confirm Model Retraining"
        description="This will execute the Python Scikit-Learn training pipeline in the background and update the serialized ensemble artifact. Continue?"
        confirmLabel="Start Retraining"
        variant="primary"
        loading={retraining}
        onCancel={() => setConfirmRetrain(false)}
        onConfirm={executeRetrain}
      />
    </div>
  );
};
