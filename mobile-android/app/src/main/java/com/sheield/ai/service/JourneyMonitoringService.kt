package com.sheield.ai.service

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Build
import android.os.Bundle
import android.os.IBinder
import androidx.core.app.NotificationCompat
import kotlin.math.*

class JourneyMonitoringService : Service(), LocationListener {

    private var locationManager: LocationManager? = null
    private var startLat: Double = 0.0
    private var startLng: Double = 0.0
    private var destLat: Double = 0.0
    private var destLng: Double = 0.0

    companion object {
        const val CHANNEL_ID = "sheield_journey_monitor_channel"
        const val NOTIFICATION_ID = 2001
        const val ACTION_START_MONITORING = "com.sheield.ai.START_MONITORING"
        const val ACTION_STOP_MONITORING = "com.sheield.ai.STOP_MONITORING"
    }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
        locationManager = getSystemService(Context.LOCATION_SERVICE) as? LocationManager
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START_MONITORING -> {
                startLat = intent.getDoubleExtra("START_LAT", 22.5726)
                startLng = intent.getDoubleExtra("START_LNG", 88.3639)
                destLat = intent.getDoubleExtra("DEST_LAT", 22.5855)
                destLng = intent.getDoubleExtra("DEST_LNG", 88.4214)

                val notification = buildForegroundNotification("SHEield Journey Guardian Active", "Monitoring route deviation and safety telemetry.")
                startForeground(NOTIFICATION_ID, notification)
                startLocationTracking()
            }
            ACTION_STOP_MONITORING -> {
                stopLocationTracking()
                stopForeground(STOP_FOREGROUND_REMOVE)
                stopSelf()
            }
        }
        return START_STICKY
    }

    private fun startLocationTracking() {
        try {
            locationManager?.requestLocationUpdates(
                LocationManager.GPS_PROVIDER,
                15000L, // 15 seconds
                10f,     // 10 meters
                this
            )
        } catch (e: SecurityException) {
            // Permission missing
        }
    }

    private fun stopLocationTracking() {
        locationManager?.removeUpdates(this)
    }

    override fun onLocationChanged(location: Location) {
        val deviationKm = computeCorridorDeviation(location.latitude, location.longitude, startLat, startLng, destLat, destLng)
        if (deviationKm > 1.5) {
            updateNotification("🚨 Corridor Deviation Alert!", "You have deviated ${String.format("%.1f", deviationKm)}km from the scheduled route.")
        }
    }

    private fun computeCorridorDeviation(lat: Double, lng: Double, sLat: Double, sLng: Double, dLat: Double, dLng: Double): Double {
        val r = 6371.0
        val d13 = haversineDistance(sLat, sLng, lat, lng) / r
        if (d13 == 0.0) return 0.0

        val y = sin(Math.toRadians(dLng - sLng)) * cos(Math.toRadians(dLat))
        val x = cos(Math.toRadians(sLat)) * sin(Math.toRadians(dLat)) - sin(Math.toRadians(sLat)) * cos(Math.toRadians(dLat)) * cos(Math.toRadians(dLng - sLng))
        val b12 = atan2(y, x)

        val y3 = sin(Math.toRadians(lng - sLng)) * cos(Math.toRadians(lat))
        val x3 = cos(Math.toRadians(sLat)) * sin(Math.toRadians(lat)) - sin(Math.toRadians(sLat)) * cos(Math.toRadians(lat)) * cos(Math.toRadians(lng - sLng))
        val b13 = atan2(y3, x3)

        val dxt = asin(sin(d13) * sin(b13 - b12))
        return abs(dxt * r)
    }

    private fun haversineDistance(lat1: Double, lon1: Double, lat2: Double, lon2: Double): Double {
        val r = 6371.0
        val dLat = Math.toRadians(lat2 - lat1)
        val dLon = Math.toRadians(lon2 - lon1)
        val a = sin(dLat / 2) * sin(dLat / 2) + cos(Math.toRadians(lat1)) * cos(Math.toRadians(lat2)) * sin(dLon / 2) * sin(dLon / 2)
        val c = 2 * atan2(sqrt(a), sqrt(1 - a))
        return r * c
    }

    private fun buildForegroundNotification(title: String, message: String): Notification {
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle(title)
            .setContentText(message)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .build()
    }

    private fun updateNotification(title: String, message: String) {
        val manager = getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
        manager?.notify(NOTIFICATION_ID, buildForegroundNotification(title, message))
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "SHEield Journey Monitoring",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Foreground notifications for continuous journey safety telemetry"
            }
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
            manager?.createNotificationChannel(channel)
        }
    }

    override fun onBind(intent: Intent?): IBinder? = null
}

