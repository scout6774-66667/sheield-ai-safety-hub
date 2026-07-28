/**
 * Client
 **/

import * as runtime from "./runtime/library.js";
import $Types = runtime.Types; // general types
import $Public = runtime.Types.Public;
import $Utils = runtime.Types.Utils;
import $Extensions = runtime.Types.Extensions;
import $Result = runtime.Types.Result;

export type PrismaPromise<T> = $Public.PrismaPromise<T>;

/**
 * Model User
 *
 */
export type User = $Result.DefaultSelection<Prisma.$UserPayload>;
/**
 * Model Session
 *
 */
export type Session = $Result.DefaultSelection<Prisma.$SessionPayload>;
/**
 * Model LoginHistory
 *
 */
export type LoginHistory = $Result.DefaultSelection<Prisma.$LoginHistoryPayload>;
/**
 * Model PasswordReset
 *
 */
export type PasswordReset = $Result.DefaultSelection<Prisma.$PasswordResetPayload>;
/**
 * Model Journey
 *
 */
export type Journey = $Result.DefaultSelection<Prisma.$JourneyPayload>;
/**
 * Model Report
 *
 */
export type Report = $Result.DefaultSelection<Prisma.$ReportPayload>;
/**
 * Model Notification
 *
 */
export type Notification = $Result.DefaultSelection<Prisma.$NotificationPayload>;
/**
 * Model UserPreference
 *
 */
export type UserPreference = $Result.DefaultSelection<Prisma.$UserPreferencePayload>;
/**
 * Model RideVerification
 *
 */
export type RideVerification = $Result.DefaultSelection<Prisma.$RideVerificationPayload>;

/**
 * ##  Prisma Client ʲˢ
 *
 * Type-safe database client for TypeScript & Node.js
 * @example
 * ```
 * const prisma = new PrismaClient()
 * // Fetch zero or more Users
 * const users = await prisma.user.findMany()
 * ```
 *
 *
 * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
 */
export class PrismaClient<
  ClientOptions extends Prisma.PrismaClientOptions = Prisma.PrismaClientOptions,
  const U = "log" extends keyof ClientOptions
    ? ClientOptions["log"] extends Array<Prisma.LogLevel | Prisma.LogDefinition>
      ? Prisma.GetEvents<ClientOptions["log"]>
      : never
    : never,
  ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
> {
  [K: symbol]: { types: Prisma.TypeMap<ExtArgs>["other"] };

  /**
   * ##  Prisma Client ʲˢ
   *
   * Type-safe database client for TypeScript & Node.js
   * @example
   * ```
   * const prisma = new PrismaClient()
   * // Fetch zero or more Users
   * const users = await prisma.user.findMany()
   * ```
   *
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
   */

  constructor(optionsArg?: Prisma.Subset<ClientOptions, Prisma.PrismaClientOptions>);
  $on<V extends U>(
    eventType: V,
    callback: (event: V extends "query" ? Prisma.QueryEvent : Prisma.LogEvent) => void,
  ): PrismaClient;

  /**
   * Connect with the database
   */
  $connect(): $Utils.JsPromise<void>;

  /**
   * Disconnect from the database
   */
  $disconnect(): $Utils.JsPromise<void>;

  /**
   * Executes a prepared raw query and returns the number of affected rows.
   * @example
   * ```
   * const result = await prisma.$executeRaw`UPDATE User SET cool = ${true} WHERE email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRaw<T = unknown>(
    query: TemplateStringsArray | Prisma.Sql,
    ...values: any[]
  ): Prisma.PrismaPromise<number>;

  /**
   * Executes a raw query and returns the number of affected rows.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$executeRawUnsafe('UPDATE User SET cool = $1 WHERE email = $2 ;', true, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Performs a prepared raw query and returns the `SELECT` data.
   * @example
   * ```
   * const result = await prisma.$queryRaw`SELECT * FROM User WHERE id = ${1} OR email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRaw<T = unknown>(
    query: TemplateStringsArray | Prisma.Sql,
    ...values: any[]
  ): Prisma.PrismaPromise<T>;

  /**
   * Performs a raw query and returns the `SELECT` data.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$queryRawUnsafe('SELECT * FROM User WHERE id = $1 OR email = $2;', 1, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<T>;

  /**
   * Allows the running of a sequence of read/write operations that are guaranteed to either succeed or fail as a whole.
   * @example
   * ```
   * const [george, bob, alice] = await prisma.$transaction([
   *   prisma.user.create({ data: { name: 'George' } }),
   *   prisma.user.create({ data: { name: 'Bob' } }),
   *   prisma.user.create({ data: { name: 'Alice' } }),
   * ])
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/concepts/components/prisma-client/transactions).
   */
  $transaction<P extends Prisma.PrismaPromise<any>[]>(
    arg: [...P],
    options?: { isolationLevel?: Prisma.TransactionIsolationLevel },
  ): $Utils.JsPromise<runtime.Types.Utils.UnwrapTuple<P>>;

  $transaction<R>(
    fn: (prisma: Omit<PrismaClient, runtime.ITXClientDenyList>) => $Utils.JsPromise<R>,
    options?: {
      maxWait?: number;
      timeout?: number;
      isolationLevel?: Prisma.TransactionIsolationLevel;
    },
  ): $Utils.JsPromise<R>;

  $extends: $Extensions.ExtendsHook<
    "extends",
    Prisma.TypeMapCb<ClientOptions>,
    ExtArgs,
    $Utils.Call<
      Prisma.TypeMapCb<ClientOptions>,
      {
        extArgs: ExtArgs;
      }
    >
  >;

  /**
   * `prisma.user`: Exposes CRUD operations for the **User** model.
   * Example usage:
   * ```ts
   * // Fetch zero or more Users
   * const users = await prisma.user.findMany()
   * ```
   */
  get user(): Prisma.UserDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.session`: Exposes CRUD operations for the **Session** model.
   * Example usage:
   * ```ts
   * // Fetch zero or more Sessions
   * const sessions = await prisma.session.findMany()
   * ```
   */
  get session(): Prisma.SessionDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.loginHistory`: Exposes CRUD operations for the **LoginHistory** model.
   * Example usage:
   * ```ts
   * // Fetch zero or more LoginHistories
   * const loginHistories = await prisma.loginHistory.findMany()
   * ```
   */
  get loginHistory(): Prisma.LoginHistoryDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.passwordReset`: Exposes CRUD operations for the **PasswordReset** model.
   * Example usage:
   * ```ts
   * // Fetch zero or more PasswordResets
   * const passwordResets = await prisma.passwordReset.findMany()
   * ```
   */
  get passwordReset(): Prisma.PasswordResetDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.journey`: Exposes CRUD operations for the **Journey** model.
   * Example usage:
   * ```ts
   * // Fetch zero or more Journeys
   * const journeys = await prisma.journey.findMany()
   * ```
   */
  get journey(): Prisma.JourneyDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.report`: Exposes CRUD operations for the **Report** model.
   * Example usage:
   * ```ts
   * // Fetch zero or more Reports
   * const reports = await prisma.report.findMany()
   * ```
   */
  get report(): Prisma.ReportDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.notification`: Exposes CRUD operations for the **Notification** model.
   * Example usage:
   * ```ts
   * // Fetch zero or more Notifications
   * const notifications = await prisma.notification.findMany()
   * ```
   */
  get notification(): Prisma.NotificationDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.userPreference`: Exposes CRUD operations for the **UserPreference** model.
   * Example usage:
   * ```ts
   * // Fetch zero or more UserPreferences
   * const userPreferences = await prisma.userPreference.findMany()
   * ```
   */
  get userPreference(): Prisma.UserPreferenceDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.rideVerification`: Exposes CRUD operations for the **RideVerification** model.
   * Example usage:
   * ```ts
   * // Fetch zero or more RideVerifications
   * const rideVerifications = await prisma.rideVerification.findMany()
   * ```
   */
  get rideVerification(): Prisma.RideVerificationDelegate<ExtArgs, ClientOptions>;
}

export namespace Prisma {
  export import DMMF = runtime.DMMF;

  export type PrismaPromise<T> = $Public.PrismaPromise<T>;

  /**
   * Validator
   */
  export import validator = runtime.Public.validator;

  /**
   * Prisma Errors
   */
  export import PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError;
  export import PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError;
  export import PrismaClientRustPanicError = runtime.PrismaClientRustPanicError;
  export import PrismaClientInitializationError = runtime.PrismaClientInitializationError;
  export import PrismaClientValidationError = runtime.PrismaClientValidationError;

  /**
   * Re-export of sql-template-tag
   */
  export import sql = runtime.sqltag;
  export import empty = runtime.empty;
  export import join = runtime.join;
  export import raw = runtime.raw;
  export import Sql = runtime.Sql;

  /**
   * Decimal.js
   */
  export import Decimal = runtime.Decimal;

  export type DecimalJsLike = runtime.DecimalJsLike;

  /**
   * Metrics
   */
  export type Metrics = runtime.Metrics;
  export type Metric<T> = runtime.Metric<T>;
  export type MetricHistogram = runtime.MetricHistogram;
  export type MetricHistogramBucket = runtime.MetricHistogramBucket;

  /**
   * Extensions
   */
  export import Extension = $Extensions.UserArgs;
  export import getExtensionContext = runtime.Extensions.getExtensionContext;
  export import Args = $Public.Args;
  export import Payload = $Public.Payload;
  export import Result = $Public.Result;
  export import Exact = $Public.Exact;

  /**
   * Prisma Client JS version: 6.19.3
   * Query Engine version: c2990dca591cba766e3b7ef5d9e8a84796e47ab7
   */
  export type PrismaVersion = {
    client: string;
  };

  export const prismaVersion: PrismaVersion;

  /**
   * Utility Types
   */

  export import Bytes = runtime.Bytes;
  export import JsonObject = runtime.JsonObject;
  export import JsonArray = runtime.JsonArray;
  export import JsonValue = runtime.JsonValue;
  export import InputJsonObject = runtime.InputJsonObject;
  export import InputJsonArray = runtime.InputJsonArray;
  export import InputJsonValue = runtime.InputJsonValue;

  /**
   * Types of the values used to represent different kinds of `null` values when working with JSON fields.
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  namespace NullTypes {
    /**
     * Type of `Prisma.DbNull`.
     *
     * You cannot use other instances of this class. Please use the `Prisma.DbNull` value.
     *
     * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
     */
    class DbNull {
      private DbNull: never;
      private constructor();
    }

    /**
     * Type of `Prisma.JsonNull`.
     *
     * You cannot use other instances of this class. Please use the `Prisma.JsonNull` value.
     *
     * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
     */
    class JsonNull {
      private JsonNull: never;
      private constructor();
    }

    /**
     * Type of `Prisma.AnyNull`.
     *
     * You cannot use other instances of this class. Please use the `Prisma.AnyNull` value.
     *
     * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
     */
    class AnyNull {
      private AnyNull: never;
      private constructor();
    }
  }

  /**
   * Helper for filtering JSON entries that have `null` on the database (empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const DbNull: NullTypes.DbNull;

  /**
   * Helper for filtering JSON entries that have JSON `null` values (not empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const JsonNull: NullTypes.JsonNull;

  /**
   * Helper for filtering JSON entries that are `Prisma.DbNull` or `Prisma.JsonNull`
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const AnyNull: NullTypes.AnyNull;

  type SelectAndInclude = {
    select: any;
    include: any;
  };

  type SelectAndOmit = {
    select: any;
    omit: any;
  };

  /**
   * Get the type of the value, that the Promise holds.
   */
  export type PromiseType<T extends PromiseLike<any>> = T extends PromiseLike<infer U> ? U : T;

  /**
   * Get the return type of a function which returns a Promise.
   */
  export type PromiseReturnType<T extends (...args: any) => $Utils.JsPromise<any>> = PromiseType<
    ReturnType<T>
  >;

  /**
   * From T, pick a set of properties whose keys are in the union K
   */
  type Prisma__Pick<T, K extends keyof T> = {
    [P in K]: T[P];
  };

  export type Enumerable<T> = T | Array<T>;

  export type RequiredKeys<T> = {
    [K in keyof T]-?: {} extends Prisma__Pick<T, K> ? never : K;
  }[keyof T];

  export type TruthyKeys<T> = keyof {
    [K in keyof T as T[K] extends false | undefined | null ? never : K]: K;
  };

  export type TrueKeys<T> = TruthyKeys<Prisma__Pick<T, RequiredKeys<T>>>;

  /**
   * Subset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection
   */
  export type Subset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
  };

  /**
   * SelectSubset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection.
   * Additionally, it validates, if both select and include are present. If the case, it errors.
   */
  export type SelectSubset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
  } & (T extends SelectAndInclude
    ? "Please either choose `select` or `include`."
    : T extends SelectAndOmit
      ? "Please either choose `select` or `omit`."
      : {});

  /**
   * Subset + Intersection
   * @desc From `T` pick properties that exist in `U` and intersect `K`
   */
  export type SubsetIntersection<T, U, K> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
  } & K;

  type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };

  /**
   * XOR is needed to have a real mutually exclusive union type
   * https://stackoverflow.com/questions/42123407/does-typescript-support-mutually-exclusive-types
   */
  type XOR<T, U> = T extends object
    ? U extends object
      ? (Without<T, U> & U) | (Without<U, T> & T)
      : U
    : T;

  /**
   * Is T a Record?
   */
  type IsObject<T extends any> =
    T extends Array<any>
      ? False
      : T extends Date
        ? False
        : T extends Uint8Array
          ? False
          : T extends BigInt
            ? False
            : T extends object
              ? True
              : False;

  /**
   * If it's T[], return T
   */
  export type UnEnumerate<T extends unknown> = T extends Array<infer U> ? U : T;

  /**
   * From ts-toolbelt
   */

  type __Either<O extends object, K extends Key> = Omit<O, K> &
    {
      // Merge all but K
      [P in K]: Prisma__Pick<O, P & keyof O>; // With K possibilities
    }[K];

  type EitherStrict<O extends object, K extends Key> = Strict<__Either<O, K>>;

  type EitherLoose<O extends object, K extends Key> = ComputeRaw<__Either<O, K>>;

  type _Either<O extends object, K extends Key, strict extends Boolean> = {
    1: EitherStrict<O, K>;
    0: EitherLoose<O, K>;
  }[strict];

  type Either<O extends object, K extends Key, strict extends Boolean = 1> = O extends unknown
    ? _Either<O, K, strict>
    : never;

  export type Union = any;

  type PatchUndefined<O extends object, O1 extends object> = {
    [K in keyof O]: O[K] extends undefined ? At<O1, K> : O[K];
  } & {};

  /** Helper Types for "Merge" **/
  export type IntersectOf<U extends Union> = (U extends unknown ? (k: U) => void : never) extends (
    k: infer I,
  ) => void
    ? I
    : never;

  export type Overwrite<O extends object, O1 extends object> = {
    [K in keyof O]: K extends keyof O1 ? O1[K] : O[K];
  } & {};

  type _Merge<U extends object> = IntersectOf<
    Overwrite<
      U,
      {
        [K in keyof U]-?: At<U, K>;
      }
    >
  >;

  type Key = string | number | symbol;
  type AtBasic<O extends object, K extends Key> = K extends keyof O ? O[K] : never;
  type AtStrict<O extends object, K extends Key> = O[K & keyof O];
  type AtLoose<O extends object, K extends Key> = O extends unknown ? AtStrict<O, K> : never;
  export type At<O extends object, K extends Key, strict extends Boolean = 1> = {
    1: AtStrict<O, K>;
    0: AtLoose<O, K>;
  }[strict];

  export type ComputeRaw<A extends any> = A extends Function
    ? A
    : {
        [K in keyof A]: A[K];
      } & {};

  export type OptionalFlat<O> = {
    [K in keyof O]?: O[K];
  } & {};

  type _Record<K extends keyof any, T> = {
    [P in K]: T;
  };

  // cause typescript not to expand types and preserve names
  type NoExpand<T> = T extends unknown ? T : never;

  // this type assumes the passed object is entirely optional
  type AtLeast<O extends object, K extends string> = NoExpand<
    O extends unknown
      ? | (K extends keyof O ? { [P in K]: O[P] } & O : O)
        | ({ [P in keyof O as P extends K ? P : never]-?: O[P] } & O)
      : never
  >;

  type _Strict<U, _U = U> = U extends unknown
    ? U & OptionalFlat<_Record<Exclude<Keys<_U>, keyof U>, never>>
    : never;

  export type Strict<U extends object> = ComputeRaw<_Strict<U>>;
  /** End Helper Types for "Merge" **/

  export type Merge<U extends object> = ComputeRaw<_Merge<Strict<U>>>;

  /**
  A [[Boolean]]
  */
  export type Boolean = True | False;

  // /**
  // 1
  // */
  export type True = 1;

  /**
  0
  */
  export type False = 0;

  export type Not<B extends Boolean> = {
    0: 1;
    1: 0;
  }[B];

  export type Extends<A1 extends any, A2 extends any> = [A1] extends [never]
    ? 0 // anything `never` is false
    : A1 extends A2
      ? 1
      : 0;

  export type Has<U extends Union, U1 extends Union> = Not<Extends<Exclude<U1, U>, U1>>;

  export type Or<B1 extends Boolean, B2 extends Boolean> = {
    0: {
      0: 0;
      1: 1;
    };
    1: {
      0: 1;
      1: 1;
    };
  }[B1][B2];

  export type Keys<U extends Union> = U extends unknown ? keyof U : never;

  type Cast<A, B> = A extends B ? A : B;

  export const type: unique symbol;

  /**
   * Used by group by
   */

  export type GetScalarType<T, O> = O extends object
    ? {
        [P in keyof T]: P extends keyof O ? O[P] : never;
      }
    : never;

  type FieldPaths<T, U = Omit<T, "_avg" | "_sum" | "_count" | "_min" | "_max">> =
    IsObject<T> extends True ? U : T;

  type GetHavingFields<T> = {
    [K in keyof T]: Or<Or<Extends<"OR", K>, Extends<"AND", K>>, Extends<"NOT", K>> extends True
      ? // infer is only needed to not hit TS limit
        // based on the brilliant idea of Pierre-Antoine Mills
        // https://github.com/microsoft/TypeScript/issues/30188#issuecomment-478938437
        T[K] extends infer TK
        ? GetHavingFields<UnEnumerate<TK> extends object ? Merge<UnEnumerate<TK>> : never>
        : never
      : {} extends FieldPaths<T[K]>
        ? never
        : K;
  }[keyof T];

  /**
   * Convert tuple to union
   */
  type _TupleToUnion<T> = T extends (infer E)[] ? E : never;
  type TupleToUnion<K extends readonly any[]> = _TupleToUnion<K>;
  type MaybeTupleToUnion<T> = T extends any[] ? TupleToUnion<T> : T;

  /**
   * Like `Pick`, but additionally can also accept an array of keys
   */
  type PickEnumerable<T, K extends Enumerable<keyof T> | keyof T> = Prisma__Pick<
    T,
    MaybeTupleToUnion<K>
  >;

  /**
   * Exclude all keys with underscores
   */
  type ExcludeUnderscoreKeys<T extends string> = T extends `_${string}` ? never : T;

  export type FieldRef<Model, FieldType> = runtime.FieldRef<Model, FieldType>;

  type FieldRefInputType<Model, FieldType> = Model extends never
    ? never
    : FieldRef<Model, FieldType>;

  export const ModelName: {
    User: "User";
    Session: "Session";
    LoginHistory: "LoginHistory";
    PasswordReset: "PasswordReset";
    Journey: "Journey";
    Report: "Report";
    Notification: "Notification";
    UserPreference: "UserPreference";
    RideVerification: "RideVerification";
  };

  export type ModelName = (typeof ModelName)[keyof typeof ModelName];

  export type Datasources = {
    db?: Datasource;
  };

  interface TypeMapCb<ClientOptions = {}> extends $Utils.Fn<
    { extArgs: $Extensions.InternalArgs },
    $Utils.Record<string, any>
  > {
    returns: Prisma.TypeMap<
      this["params"]["extArgs"],
      ClientOptions extends { omit: infer OmitOptions } ? OmitOptions : {}
    >;
  }

  export type TypeMap<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > = {
    globalOmitOptions: {
      omit: GlobalOmitOptions;
    };
    meta: {
      modelProps:
        | "user"
        | "session"
        | "loginHistory"
        | "passwordReset"
        | "journey"
        | "report"
        | "notification"
        | "userPreference"
        | "rideVerification";
      txIsolationLevel: Prisma.TransactionIsolationLevel;
    };
    model: {
      User: {
        payload: Prisma.$UserPayload<ExtArgs>;
        fields: Prisma.UserFieldRefs;
        operations: {
          findUnique: {
            args: Prisma.UserFindUniqueArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPayload> | null;
          };
          findUniqueOrThrow: {
            args: Prisma.UserFindUniqueOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPayload>;
          };
          findFirst: {
            args: Prisma.UserFindFirstArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPayload> | null;
          };
          findFirstOrThrow: {
            args: Prisma.UserFindFirstOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPayload>;
          };
          findMany: {
            args: Prisma.UserFindManyArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[];
          };
          create: {
            args: Prisma.UserCreateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPayload>;
          };
          createMany: {
            args: Prisma.UserCreateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          createManyAndReturn: {
            args: Prisma.UserCreateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[];
          };
          delete: {
            args: Prisma.UserDeleteArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPayload>;
          };
          update: {
            args: Prisma.UserUpdateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPayload>;
          };
          deleteMany: {
            args: Prisma.UserDeleteManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateMany: {
            args: Prisma.UserUpdateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateManyAndReturn: {
            args: Prisma.UserUpdateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[];
          };
          upsert: {
            args: Prisma.UserUpsertArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPayload>;
          };
          aggregate: {
            args: Prisma.UserAggregateArgs<ExtArgs>;
            result: $Utils.Optional<AggregateUser>;
          };
          groupBy: {
            args: Prisma.UserGroupByArgs<ExtArgs>;
            result: $Utils.Optional<UserGroupByOutputType>[];
          };
          count: {
            args: Prisma.UserCountArgs<ExtArgs>;
            result: $Utils.Optional<UserCountAggregateOutputType> | number;
          };
        };
      };
      Session: {
        payload: Prisma.$SessionPayload<ExtArgs>;
        fields: Prisma.SessionFieldRefs;
        operations: {
          findUnique: {
            args: Prisma.SessionFindUniqueArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$SessionPayload> | null;
          };
          findUniqueOrThrow: {
            args: Prisma.SessionFindUniqueOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>;
          };
          findFirst: {
            args: Prisma.SessionFindFirstArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$SessionPayload> | null;
          };
          findFirstOrThrow: {
            args: Prisma.SessionFindFirstOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>;
          };
          findMany: {
            args: Prisma.SessionFindManyArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>[];
          };
          create: {
            args: Prisma.SessionCreateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>;
          };
          createMany: {
            args: Prisma.SessionCreateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          createManyAndReturn: {
            args: Prisma.SessionCreateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>[];
          };
          delete: {
            args: Prisma.SessionDeleteArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>;
          };
          update: {
            args: Prisma.SessionUpdateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>;
          };
          deleteMany: {
            args: Prisma.SessionDeleteManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateMany: {
            args: Prisma.SessionUpdateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateManyAndReturn: {
            args: Prisma.SessionUpdateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>[];
          };
          upsert: {
            args: Prisma.SessionUpsertArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>;
          };
          aggregate: {
            args: Prisma.SessionAggregateArgs<ExtArgs>;
            result: $Utils.Optional<AggregateSession>;
          };
          groupBy: {
            args: Prisma.SessionGroupByArgs<ExtArgs>;
            result: $Utils.Optional<SessionGroupByOutputType>[];
          };
          count: {
            args: Prisma.SessionCountArgs<ExtArgs>;
            result: $Utils.Optional<SessionCountAggregateOutputType> | number;
          };
        };
      };
      LoginHistory: {
        payload: Prisma.$LoginHistoryPayload<ExtArgs>;
        fields: Prisma.LoginHistoryFieldRefs;
        operations: {
          findUnique: {
            args: Prisma.LoginHistoryFindUniqueArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$LoginHistoryPayload> | null;
          };
          findUniqueOrThrow: {
            args: Prisma.LoginHistoryFindUniqueOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$LoginHistoryPayload>;
          };
          findFirst: {
            args: Prisma.LoginHistoryFindFirstArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$LoginHistoryPayload> | null;
          };
          findFirstOrThrow: {
            args: Prisma.LoginHistoryFindFirstOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$LoginHistoryPayload>;
          };
          findMany: {
            args: Prisma.LoginHistoryFindManyArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$LoginHistoryPayload>[];
          };
          create: {
            args: Prisma.LoginHistoryCreateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$LoginHistoryPayload>;
          };
          createMany: {
            args: Prisma.LoginHistoryCreateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          createManyAndReturn: {
            args: Prisma.LoginHistoryCreateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$LoginHistoryPayload>[];
          };
          delete: {
            args: Prisma.LoginHistoryDeleteArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$LoginHistoryPayload>;
          };
          update: {
            args: Prisma.LoginHistoryUpdateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$LoginHistoryPayload>;
          };
          deleteMany: {
            args: Prisma.LoginHistoryDeleteManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateMany: {
            args: Prisma.LoginHistoryUpdateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateManyAndReturn: {
            args: Prisma.LoginHistoryUpdateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$LoginHistoryPayload>[];
          };
          upsert: {
            args: Prisma.LoginHistoryUpsertArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$LoginHistoryPayload>;
          };
          aggregate: {
            args: Prisma.LoginHistoryAggregateArgs<ExtArgs>;
            result: $Utils.Optional<AggregateLoginHistory>;
          };
          groupBy: {
            args: Prisma.LoginHistoryGroupByArgs<ExtArgs>;
            result: $Utils.Optional<LoginHistoryGroupByOutputType>[];
          };
          count: {
            args: Prisma.LoginHistoryCountArgs<ExtArgs>;
            result: $Utils.Optional<LoginHistoryCountAggregateOutputType> | number;
          };
        };
      };
      PasswordReset: {
        payload: Prisma.$PasswordResetPayload<ExtArgs>;
        fields: Prisma.PasswordResetFieldRefs;
        operations: {
          findUnique: {
            args: Prisma.PasswordResetFindUniqueArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$PasswordResetPayload> | null;
          };
          findUniqueOrThrow: {
            args: Prisma.PasswordResetFindUniqueOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$PasswordResetPayload>;
          };
          findFirst: {
            args: Prisma.PasswordResetFindFirstArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$PasswordResetPayload> | null;
          };
          findFirstOrThrow: {
            args: Prisma.PasswordResetFindFirstOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$PasswordResetPayload>;
          };
          findMany: {
            args: Prisma.PasswordResetFindManyArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$PasswordResetPayload>[];
          };
          create: {
            args: Prisma.PasswordResetCreateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$PasswordResetPayload>;
          };
          createMany: {
            args: Prisma.PasswordResetCreateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          createManyAndReturn: {
            args: Prisma.PasswordResetCreateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$PasswordResetPayload>[];
          };
          delete: {
            args: Prisma.PasswordResetDeleteArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$PasswordResetPayload>;
          };
          update: {
            args: Prisma.PasswordResetUpdateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$PasswordResetPayload>;
          };
          deleteMany: {
            args: Prisma.PasswordResetDeleteManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateMany: {
            args: Prisma.PasswordResetUpdateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateManyAndReturn: {
            args: Prisma.PasswordResetUpdateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$PasswordResetPayload>[];
          };
          upsert: {
            args: Prisma.PasswordResetUpsertArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$PasswordResetPayload>;
          };
          aggregate: {
            args: Prisma.PasswordResetAggregateArgs<ExtArgs>;
            result: $Utils.Optional<AggregatePasswordReset>;
          };
          groupBy: {
            args: Prisma.PasswordResetGroupByArgs<ExtArgs>;
            result: $Utils.Optional<PasswordResetGroupByOutputType>[];
          };
          count: {
            args: Prisma.PasswordResetCountArgs<ExtArgs>;
            result: $Utils.Optional<PasswordResetCountAggregateOutputType> | number;
          };
        };
      };
      Journey: {
        payload: Prisma.$JourneyPayload<ExtArgs>;
        fields: Prisma.JourneyFieldRefs;
        operations: {
          findUnique: {
            args: Prisma.JourneyFindUniqueArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$JourneyPayload> | null;
          };
          findUniqueOrThrow: {
            args: Prisma.JourneyFindUniqueOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$JourneyPayload>;
          };
          findFirst: {
            args: Prisma.JourneyFindFirstArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$JourneyPayload> | null;
          };
          findFirstOrThrow: {
            args: Prisma.JourneyFindFirstOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$JourneyPayload>;
          };
          findMany: {
            args: Prisma.JourneyFindManyArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$JourneyPayload>[];
          };
          create: {
            args: Prisma.JourneyCreateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$JourneyPayload>;
          };
          createMany: {
            args: Prisma.JourneyCreateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          createManyAndReturn: {
            args: Prisma.JourneyCreateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$JourneyPayload>[];
          };
          delete: {
            args: Prisma.JourneyDeleteArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$JourneyPayload>;
          };
          update: {
            args: Prisma.JourneyUpdateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$JourneyPayload>;
          };
          deleteMany: {
            args: Prisma.JourneyDeleteManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateMany: {
            args: Prisma.JourneyUpdateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateManyAndReturn: {
            args: Prisma.JourneyUpdateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$JourneyPayload>[];
          };
          upsert: {
            args: Prisma.JourneyUpsertArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$JourneyPayload>;
          };
          aggregate: {
            args: Prisma.JourneyAggregateArgs<ExtArgs>;
            result: $Utils.Optional<AggregateJourney>;
          };
          groupBy: {
            args: Prisma.JourneyGroupByArgs<ExtArgs>;
            result: $Utils.Optional<JourneyGroupByOutputType>[];
          };
          count: {
            args: Prisma.JourneyCountArgs<ExtArgs>;
            result: $Utils.Optional<JourneyCountAggregateOutputType> | number;
          };
        };
      };
      Report: {
        payload: Prisma.$ReportPayload<ExtArgs>;
        fields: Prisma.ReportFieldRefs;
        operations: {
          findUnique: {
            args: Prisma.ReportFindUniqueArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$ReportPayload> | null;
          };
          findUniqueOrThrow: {
            args: Prisma.ReportFindUniqueOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$ReportPayload>;
          };
          findFirst: {
            args: Prisma.ReportFindFirstArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$ReportPayload> | null;
          };
          findFirstOrThrow: {
            args: Prisma.ReportFindFirstOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$ReportPayload>;
          };
          findMany: {
            args: Prisma.ReportFindManyArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$ReportPayload>[];
          };
          create: {
            args: Prisma.ReportCreateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$ReportPayload>;
          };
          createMany: {
            args: Prisma.ReportCreateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          createManyAndReturn: {
            args: Prisma.ReportCreateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$ReportPayload>[];
          };
          delete: {
            args: Prisma.ReportDeleteArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$ReportPayload>;
          };
          update: {
            args: Prisma.ReportUpdateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$ReportPayload>;
          };
          deleteMany: {
            args: Prisma.ReportDeleteManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateMany: {
            args: Prisma.ReportUpdateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateManyAndReturn: {
            args: Prisma.ReportUpdateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$ReportPayload>[];
          };
          upsert: {
            args: Prisma.ReportUpsertArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$ReportPayload>;
          };
          aggregate: {
            args: Prisma.ReportAggregateArgs<ExtArgs>;
            result: $Utils.Optional<AggregateReport>;
          };
          groupBy: {
            args: Prisma.ReportGroupByArgs<ExtArgs>;
            result: $Utils.Optional<ReportGroupByOutputType>[];
          };
          count: {
            args: Prisma.ReportCountArgs<ExtArgs>;
            result: $Utils.Optional<ReportCountAggregateOutputType> | number;
          };
        };
      };
      Notification: {
        payload: Prisma.$NotificationPayload<ExtArgs>;
        fields: Prisma.NotificationFieldRefs;
        operations: {
          findUnique: {
            args: Prisma.NotificationFindUniqueArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload> | null;
          };
          findUniqueOrThrow: {
            args: Prisma.NotificationFindUniqueOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>;
          };
          findFirst: {
            args: Prisma.NotificationFindFirstArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload> | null;
          };
          findFirstOrThrow: {
            args: Prisma.NotificationFindFirstOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>;
          };
          findMany: {
            args: Prisma.NotificationFindManyArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>[];
          };
          create: {
            args: Prisma.NotificationCreateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>;
          };
          createMany: {
            args: Prisma.NotificationCreateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          createManyAndReturn: {
            args: Prisma.NotificationCreateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>[];
          };
          delete: {
            args: Prisma.NotificationDeleteArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>;
          };
          update: {
            args: Prisma.NotificationUpdateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>;
          };
          deleteMany: {
            args: Prisma.NotificationDeleteManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateMany: {
            args: Prisma.NotificationUpdateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateManyAndReturn: {
            args: Prisma.NotificationUpdateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>[];
          };
          upsert: {
            args: Prisma.NotificationUpsertArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>;
          };
          aggregate: {
            args: Prisma.NotificationAggregateArgs<ExtArgs>;
            result: $Utils.Optional<AggregateNotification>;
          };
          groupBy: {
            args: Prisma.NotificationGroupByArgs<ExtArgs>;
            result: $Utils.Optional<NotificationGroupByOutputType>[];
          };
          count: {
            args: Prisma.NotificationCountArgs<ExtArgs>;
            result: $Utils.Optional<NotificationCountAggregateOutputType> | number;
          };
        };
      };
      UserPreference: {
        payload: Prisma.$UserPreferencePayload<ExtArgs>;
        fields: Prisma.UserPreferenceFieldRefs;
        operations: {
          findUnique: {
            args: Prisma.UserPreferenceFindUniqueArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload> | null;
          };
          findUniqueOrThrow: {
            args: Prisma.UserPreferenceFindUniqueOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>;
          };
          findFirst: {
            args: Prisma.UserPreferenceFindFirstArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload> | null;
          };
          findFirstOrThrow: {
            args: Prisma.UserPreferenceFindFirstOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>;
          };
          findMany: {
            args: Prisma.UserPreferenceFindManyArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>[];
          };
          create: {
            args: Prisma.UserPreferenceCreateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>;
          };
          createMany: {
            args: Prisma.UserPreferenceCreateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          createManyAndReturn: {
            args: Prisma.UserPreferenceCreateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>[];
          };
          delete: {
            args: Prisma.UserPreferenceDeleteArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>;
          };
          update: {
            args: Prisma.UserPreferenceUpdateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>;
          };
          deleteMany: {
            args: Prisma.UserPreferenceDeleteManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateMany: {
            args: Prisma.UserPreferenceUpdateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateManyAndReturn: {
            args: Prisma.UserPreferenceUpdateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>[];
          };
          upsert: {
            args: Prisma.UserPreferenceUpsertArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>;
          };
          aggregate: {
            args: Prisma.UserPreferenceAggregateArgs<ExtArgs>;
            result: $Utils.Optional<AggregateUserPreference>;
          };
          groupBy: {
            args: Prisma.UserPreferenceGroupByArgs<ExtArgs>;
            result: $Utils.Optional<UserPreferenceGroupByOutputType>[];
          };
          count: {
            args: Prisma.UserPreferenceCountArgs<ExtArgs>;
            result: $Utils.Optional<UserPreferenceCountAggregateOutputType> | number;
          };
        };
      };
      RideVerification: {
        payload: Prisma.$RideVerificationPayload<ExtArgs>;
        fields: Prisma.RideVerificationFieldRefs;
        operations: {
          findUnique: {
            args: Prisma.RideVerificationFindUniqueArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$RideVerificationPayload> | null;
          };
          findUniqueOrThrow: {
            args: Prisma.RideVerificationFindUniqueOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$RideVerificationPayload>;
          };
          findFirst: {
            args: Prisma.RideVerificationFindFirstArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$RideVerificationPayload> | null;
          };
          findFirstOrThrow: {
            args: Prisma.RideVerificationFindFirstOrThrowArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$RideVerificationPayload>;
          };
          findMany: {
            args: Prisma.RideVerificationFindManyArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$RideVerificationPayload>[];
          };
          create: {
            args: Prisma.RideVerificationCreateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$RideVerificationPayload>;
          };
          createMany: {
            args: Prisma.RideVerificationCreateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          createManyAndReturn: {
            args: Prisma.RideVerificationCreateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$RideVerificationPayload>[];
          };
          delete: {
            args: Prisma.RideVerificationDeleteArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$RideVerificationPayload>;
          };
          update: {
            args: Prisma.RideVerificationUpdateArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$RideVerificationPayload>;
          };
          deleteMany: {
            args: Prisma.RideVerificationDeleteManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateMany: {
            args: Prisma.RideVerificationUpdateManyArgs<ExtArgs>;
            result: BatchPayload;
          };
          updateManyAndReturn: {
            args: Prisma.RideVerificationUpdateManyAndReturnArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$RideVerificationPayload>[];
          };
          upsert: {
            args: Prisma.RideVerificationUpsertArgs<ExtArgs>;
            result: $Utils.PayloadToResult<Prisma.$RideVerificationPayload>;
          };
          aggregate: {
            args: Prisma.RideVerificationAggregateArgs<ExtArgs>;
            result: $Utils.Optional<AggregateRideVerification>;
          };
          groupBy: {
            args: Prisma.RideVerificationGroupByArgs<ExtArgs>;
            result: $Utils.Optional<RideVerificationGroupByOutputType>[];
          };
          count: {
            args: Prisma.RideVerificationCountArgs<ExtArgs>;
            result: $Utils.Optional<RideVerificationCountAggregateOutputType> | number;
          };
        };
      };
    };
  } & {
    other: {
      payload: any;
      operations: {
        $executeRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]];
          result: any;
        };
        $executeRawUnsafe: {
          args: [query: string, ...values: any[]];
          result: any;
        };
        $queryRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]];
          result: any;
        };
        $queryRawUnsafe: {
          args: [query: string, ...values: any[]];
          result: any;
        };
      };
    };
  };
  export const defineExtension: $Extensions.ExtendsHook<
    "define",
    Prisma.TypeMapCb,
    $Extensions.DefaultArgs
  >;
  export type DefaultPrismaClient = PrismaClient;
  export type ErrorFormat = "pretty" | "colorless" | "minimal";
  export interface PrismaClientOptions {
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasources?: Datasources;
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasourceUrl?: string;
    /**
     * @default "colorless"
     */
    errorFormat?: ErrorFormat;
    /**
     * @example
     * ```
     * // Shorthand for `emit: 'stdout'`
     * log: ['query', 'info', 'warn', 'error']
     *
     * // Emit as events only
     * log: [
     *   { emit: 'event', level: 'query' },
     *   { emit: 'event', level: 'info' },
     *   { emit: 'event', level: 'warn' }
     *   { emit: 'event', level: 'error' }
     * ]
     *
     * / Emit as events and log to stdout
     * og: [
     *  { emit: 'stdout', level: 'query' },
     *  { emit: 'stdout', level: 'info' },
     *  { emit: 'stdout', level: 'warn' }
     *  { emit: 'stdout', level: 'error' }
     *
     * ```
     * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/logging#the-log-option).
     */
    log?: (LogLevel | LogDefinition)[];
    /**
     * The default values for transactionOptions
     * maxWait ?= 2000
     * timeout ?= 5000
     */
    transactionOptions?: {
      maxWait?: number;
      timeout?: number;
      isolationLevel?: Prisma.TransactionIsolationLevel;
    };
    /**
     * Instance of a Driver Adapter, e.g., like one provided by `@prisma/adapter-planetscale`
     */
    adapter?: runtime.SqlDriverAdapterFactory | null;
    /**
     * Global configuration for omitting model fields by default.
     *
     * @example
     * ```
     * const prisma = new PrismaClient({
     *   omit: {
     *     user: {
     *       password: true
     *     }
     *   }
     * })
     * ```
     */
    omit?: Prisma.GlobalOmitConfig;
  }
  export type GlobalOmitConfig = {
    user?: UserOmit;
    session?: SessionOmit;
    loginHistory?: LoginHistoryOmit;
    passwordReset?: PasswordResetOmit;
    journey?: JourneyOmit;
    report?: ReportOmit;
    notification?: NotificationOmit;
    userPreference?: UserPreferenceOmit;
    rideVerification?: RideVerificationOmit;
  };

  /* Types for Logging */
  export type LogLevel = "info" | "query" | "warn" | "error";
  export type LogDefinition = {
    level: LogLevel;
    emit: "stdout" | "event";
  };

  export type CheckIsLogLevel<T> = T extends LogLevel ? T : never;

  export type GetLogType<T> = CheckIsLogLevel<T extends LogDefinition ? T["level"] : T>;

  export type GetEvents<T extends any[]> =
    T extends Array<LogLevel | LogDefinition> ? GetLogType<T[number]> : never;

  export type QueryEvent = {
    timestamp: Date;
    query: string;
    params: string;
    duration: number;
    target: string;
  };

  export type LogEvent = {
    timestamp: Date;
    message: string;
    target: string;
  };
  /* End Types for Logging */

  export type PrismaAction =
    | "findUnique"
    | "findUniqueOrThrow"
    | "findMany"
    | "findFirst"
    | "findFirstOrThrow"
    | "create"
    | "createMany"
    | "createManyAndReturn"
    | "update"
    | "updateMany"
    | "updateManyAndReturn"
    | "upsert"
    | "delete"
    | "deleteMany"
    | "executeRaw"
    | "queryRaw"
    | "aggregate"
    | "count"
    | "runCommandRaw"
    | "findRaw"
    | "groupBy";

  // tested in getLogLevel.test.ts
  export function getLogLevel(log: Array<LogLevel | LogDefinition>): LogLevel | undefined;

  /**
   * `PrismaClient` proxy available in interactive transactions.
   */
  export type TransactionClient = Omit<Prisma.DefaultPrismaClient, runtime.ITXClientDenyList>;

  export type Datasource = {
    url?: string;
  };

  /**
   * Count Types
   */

  /**
   * Count Type UserCountOutputType
   */

  export type UserCountOutputType = {
    login_histories: number;
    journeys: number;
    reports: number;
    notifications: number;
    ride_verifications: number;
  };

  export type UserCountOutputTypeSelect<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    login_histories?: boolean | UserCountOutputTypeCountLogin_historiesArgs;
    journeys?: boolean | UserCountOutputTypeCountJourneysArgs;
    reports?: boolean | UserCountOutputTypeCountReportsArgs;
    notifications?: boolean | UserCountOutputTypeCountNotificationsArgs;
    ride_verifications?: boolean | UserCountOutputTypeCountRide_verificationsArgs;
  };

  // Custom InputTypes
  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeDefaultArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the UserCountOutputType
     */
    select?: UserCountOutputTypeSelect<ExtArgs> | null;
  };

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountLogin_historiesArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    where?: LoginHistoryWhereInput;
  };

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountJourneysArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    where?: JourneyWhereInput;
  };

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountReportsArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    where?: ReportWhereInput;
  };

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountNotificationsArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    where?: NotificationWhereInput;
  };

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountRide_verificationsArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    where?: RideVerificationWhereInput;
  };

  /**
   * Models
   */

  /**
   * Model User
   */

  export type AggregateUser = {
    _count: UserCountAggregateOutputType | null;
    _avg: UserAvgAggregateOutputType | null;
    _sum: UserSumAggregateOutputType | null;
    _min: UserMinAggregateOutputType | null;
    _max: UserMaxAggregateOutputType | null;
  };

  export type UserAvgAggregateOutputType = {
    safety_score: number | null;
  };

  export type UserSumAggregateOutputType = {
    safety_score: number | null;
  };

  export type UserMinAggregateOutputType = {
    id: string | null;
    full_name: string | null;
    email: string | null;
    phone: string | null;
    password_hash: string | null;
    emergency_contact_name: string | null;
    emergency_contact_number: string | null;
    profile_image: string | null;
    safety_score: number | null;
    created_at: Date | null;
    updated_at: Date | null;
    username: string | null;
    dob: string | null;
    gender: string | null;
    address_location: string | null;
    address_city: string | null;
    address_state: string | null;
    address_country: string | null;
    address_pincode: string | null;
    medical_blood_group: string | null;
    medical_allergies: string | null;
    medical_conditions: string | null;
    medical_notes: string | null;
    notif_journey_alerts: boolean | null;
    notif_emergency_notifs: boolean | null;
    notif_community_updates: boolean | null;
    notif_email_notifications: boolean | null;
    notif_sms_alerts: boolean | null;
    notif_push_notifications: boolean | null;
    priv_location_sharing: boolean | null;
    priv_trusted_contacts: boolean | null;
    priv_journey_history: boolean | null;
    priv_anonymous_reports: boolean | null;
    priv_profile_visibility: boolean | null;
    membership: string | null;
    last_password_change: Date | null;
  };

  export type UserMaxAggregateOutputType = {
    id: string | null;
    full_name: string | null;
    email: string | null;
    phone: string | null;
    password_hash: string | null;
    emergency_contact_name: string | null;
    emergency_contact_number: string | null;
    profile_image: string | null;
    safety_score: number | null;
    created_at: Date | null;
    updated_at: Date | null;
    username: string | null;
    dob: string | null;
    gender: string | null;
    address_location: string | null;
    address_city: string | null;
    address_state: string | null;
    address_country: string | null;
    address_pincode: string | null;
    medical_blood_group: string | null;
    medical_allergies: string | null;
    medical_conditions: string | null;
    medical_notes: string | null;
    notif_journey_alerts: boolean | null;
    notif_emergency_notifs: boolean | null;
    notif_community_updates: boolean | null;
    notif_email_notifications: boolean | null;
    notif_sms_alerts: boolean | null;
    notif_push_notifications: boolean | null;
    priv_location_sharing: boolean | null;
    priv_trusted_contacts: boolean | null;
    priv_journey_history: boolean | null;
    priv_anonymous_reports: boolean | null;
    priv_profile_visibility: boolean | null;
    membership: string | null;
    last_password_change: Date | null;
  };

  export type UserCountAggregateOutputType = {
    id: number;
    full_name: number;
    email: number;
    phone: number;
    password_hash: number;
    emergency_contact_name: number;
    emergency_contact_number: number;
    profile_image: number;
    safety_score: number;
    created_at: number;
    updated_at: number;
    username: number;
    dob: number;
    gender: number;
    address_location: number;
    address_city: number;
    address_state: number;
    address_country: number;
    address_pincode: number;
    emergency_contacts: number;
    medical_blood_group: number;
    medical_allergies: number;
    medical_conditions: number;
    medical_notes: number;
    notif_journey_alerts: number;
    notif_emergency_notifs: number;
    notif_community_updates: number;
    notif_email_notifications: number;
    notif_sms_alerts: number;
    notif_push_notifications: number;
    priv_location_sharing: number;
    priv_trusted_contacts: number;
    priv_journey_history: number;
    priv_anonymous_reports: number;
    priv_profile_visibility: number;
    membership: number;
    last_password_change: number;
    _all: number;
  };

  export type UserAvgAggregateInputType = {
    safety_score?: true;
  };

  export type UserSumAggregateInputType = {
    safety_score?: true;
  };

  export type UserMinAggregateInputType = {
    id?: true;
    full_name?: true;
    email?: true;
    phone?: true;
    password_hash?: true;
    emergency_contact_name?: true;
    emergency_contact_number?: true;
    profile_image?: true;
    safety_score?: true;
    created_at?: true;
    updated_at?: true;
    username?: true;
    dob?: true;
    gender?: true;
    address_location?: true;
    address_city?: true;
    address_state?: true;
    address_country?: true;
    address_pincode?: true;
    medical_blood_group?: true;
    medical_allergies?: true;
    medical_conditions?: true;
    medical_notes?: true;
    notif_journey_alerts?: true;
    notif_emergency_notifs?: true;
    notif_community_updates?: true;
    notif_email_notifications?: true;
    notif_sms_alerts?: true;
    notif_push_notifications?: true;
    priv_location_sharing?: true;
    priv_trusted_contacts?: true;
    priv_journey_history?: true;
    priv_anonymous_reports?: true;
    priv_profile_visibility?: true;
    membership?: true;
    last_password_change?: true;
  };

  export type UserMaxAggregateInputType = {
    id?: true;
    full_name?: true;
    email?: true;
    phone?: true;
    password_hash?: true;
    emergency_contact_name?: true;
    emergency_contact_number?: true;
    profile_image?: true;
    safety_score?: true;
    created_at?: true;
    updated_at?: true;
    username?: true;
    dob?: true;
    gender?: true;
    address_location?: true;
    address_city?: true;
    address_state?: true;
    address_country?: true;
    address_pincode?: true;
    medical_blood_group?: true;
    medical_allergies?: true;
    medical_conditions?: true;
    medical_notes?: true;
    notif_journey_alerts?: true;
    notif_emergency_notifs?: true;
    notif_community_updates?: true;
    notif_email_notifications?: true;
    notif_sms_alerts?: true;
    notif_push_notifications?: true;
    priv_location_sharing?: true;
    priv_trusted_contacts?: true;
    priv_journey_history?: true;
    priv_anonymous_reports?: true;
    priv_profile_visibility?: true;
    membership?: true;
    last_password_change?: true;
  };

  export type UserCountAggregateInputType = {
    id?: true;
    full_name?: true;
    email?: true;
    phone?: true;
    password_hash?: true;
    emergency_contact_name?: true;
    emergency_contact_number?: true;
    profile_image?: true;
    safety_score?: true;
    created_at?: true;
    updated_at?: true;
    username?: true;
    dob?: true;
    gender?: true;
    address_location?: true;
    address_city?: true;
    address_state?: true;
    address_country?: true;
    address_pincode?: true;
    emergency_contacts?: true;
    medical_blood_group?: true;
    medical_allergies?: true;
    medical_conditions?: true;
    medical_notes?: true;
    notif_journey_alerts?: true;
    notif_emergency_notifs?: true;
    notif_community_updates?: true;
    notif_email_notifications?: true;
    notif_sms_alerts?: true;
    notif_push_notifications?: true;
    priv_location_sharing?: true;
    priv_trusted_contacts?: true;
    priv_journey_history?: true;
    priv_anonymous_reports?: true;
    priv_profile_visibility?: true;
    membership?: true;
    last_password_change?: true;
    _all?: true;
  };

  export type UserAggregateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which User to aggregate.
     */
    where?: UserWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the start position
     */
    cursor?: UserWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Users from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Users.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Count returned Users
     **/
    _count?: true | UserCountAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to average
     **/
    _avg?: UserAvgAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to sum
     **/
    _sum?: UserSumAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the minimum value
     **/
    _min?: UserMinAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the maximum value
     **/
    _max?: UserMaxAggregateInputType;
  };

  export type GetUserAggregateType<T extends UserAggregateArgs> = {
    [P in keyof T & keyof AggregateUser]: P extends "_count" | "count"
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateUser[P]>
      : GetScalarType<T[P], AggregateUser[P]>;
  };

  export type UserGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    {
      where?: UserWhereInput;
      orderBy?: UserOrderByWithAggregationInput | UserOrderByWithAggregationInput[];
      by: UserScalarFieldEnum[] | UserScalarFieldEnum;
      having?: UserScalarWhereWithAggregatesInput;
      take?: number;
      skip?: number;
      _count?: UserCountAggregateInputType | true;
      _avg?: UserAvgAggregateInputType;
      _sum?: UserSumAggregateInputType;
      _min?: UserMinAggregateInputType;
      _max?: UserMaxAggregateInputType;
    };

  export type UserGroupByOutputType = {
    id: string;
    full_name: string;
    email: string;
    phone: string;
    password_hash: string;
    emergency_contact_name: string | null;
    emergency_contact_number: string | null;
    profile_image: string | null;
    safety_score: number;
    created_at: Date;
    updated_at: Date;
    username: string | null;
    dob: string | null;
    gender: string | null;
    address_location: string | null;
    address_city: string | null;
    address_state: string | null;
    address_country: string | null;
    address_pincode: string | null;
    emergency_contacts: JsonValue | null;
    medical_blood_group: string | null;
    medical_allergies: string | null;
    medical_conditions: string | null;
    medical_notes: string | null;
    notif_journey_alerts: boolean;
    notif_emergency_notifs: boolean;
    notif_community_updates: boolean;
    notif_email_notifications: boolean;
    notif_sms_alerts: boolean;
    notif_push_notifications: boolean;
    priv_location_sharing: boolean;
    priv_trusted_contacts: boolean;
    priv_journey_history: boolean;
    priv_anonymous_reports: boolean;
    priv_profile_visibility: boolean;
    membership: string;
    last_password_change: Date | null;
    _count: UserCountAggregateOutputType | null;
    _avg: UserAvgAggregateOutputType | null;
    _sum: UserSumAggregateOutputType | null;
    _min: UserMinAggregateOutputType | null;
    _max: UserMaxAggregateOutputType | null;
  };

  type GetUserGroupByPayload<T extends UserGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<UserGroupByOutputType, T["by"]> & {
        [P in keyof T & keyof UserGroupByOutputType]: P extends "_count"
          ? T[P] extends boolean
            ? number
            : GetScalarType<T[P], UserGroupByOutputType[P]>
          : GetScalarType<T[P], UserGroupByOutputType[P]>;
      }
    >
  >;

  export type UserSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    $Extensions.GetSelect<
      {
        id?: boolean;
        full_name?: boolean;
        email?: boolean;
        phone?: boolean;
        password_hash?: boolean;
        emergency_contact_name?: boolean;
        emergency_contact_number?: boolean;
        profile_image?: boolean;
        safety_score?: boolean;
        created_at?: boolean;
        updated_at?: boolean;
        username?: boolean;
        dob?: boolean;
        gender?: boolean;
        address_location?: boolean;
        address_city?: boolean;
        address_state?: boolean;
        address_country?: boolean;
        address_pincode?: boolean;
        emergency_contacts?: boolean;
        medical_blood_group?: boolean;
        medical_allergies?: boolean;
        medical_conditions?: boolean;
        medical_notes?: boolean;
        notif_journey_alerts?: boolean;
        notif_emergency_notifs?: boolean;
        notif_community_updates?: boolean;
        notif_email_notifications?: boolean;
        notif_sms_alerts?: boolean;
        notif_push_notifications?: boolean;
        priv_location_sharing?: boolean;
        priv_trusted_contacts?: boolean;
        priv_journey_history?: boolean;
        priv_anonymous_reports?: boolean;
        priv_profile_visibility?: boolean;
        membership?: boolean;
        last_password_change?: boolean;
        login_histories?: boolean | User$login_historiesArgs<ExtArgs>;
        journeys?: boolean | User$journeysArgs<ExtArgs>;
        reports?: boolean | User$reportsArgs<ExtArgs>;
        notifications?: boolean | User$notificationsArgs<ExtArgs>;
        preferences?: boolean | User$preferencesArgs<ExtArgs>;
        ride_verifications?: boolean | User$ride_verificationsArgs<ExtArgs>;
        _count?: boolean | UserCountOutputTypeDefaultArgs<ExtArgs>;
      },
      ExtArgs["result"]["user"]
    >;

  export type UserSelectCreateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      full_name?: boolean;
      email?: boolean;
      phone?: boolean;
      password_hash?: boolean;
      emergency_contact_name?: boolean;
      emergency_contact_number?: boolean;
      profile_image?: boolean;
      safety_score?: boolean;
      created_at?: boolean;
      updated_at?: boolean;
      username?: boolean;
      dob?: boolean;
      gender?: boolean;
      address_location?: boolean;
      address_city?: boolean;
      address_state?: boolean;
      address_country?: boolean;
      address_pincode?: boolean;
      emergency_contacts?: boolean;
      medical_blood_group?: boolean;
      medical_allergies?: boolean;
      medical_conditions?: boolean;
      medical_notes?: boolean;
      notif_journey_alerts?: boolean;
      notif_emergency_notifs?: boolean;
      notif_community_updates?: boolean;
      notif_email_notifications?: boolean;
      notif_sms_alerts?: boolean;
      notif_push_notifications?: boolean;
      priv_location_sharing?: boolean;
      priv_trusted_contacts?: boolean;
      priv_journey_history?: boolean;
      priv_anonymous_reports?: boolean;
      priv_profile_visibility?: boolean;
      membership?: boolean;
      last_password_change?: boolean;
    },
    ExtArgs["result"]["user"]
  >;

  export type UserSelectUpdateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      full_name?: boolean;
      email?: boolean;
      phone?: boolean;
      password_hash?: boolean;
      emergency_contact_name?: boolean;
      emergency_contact_number?: boolean;
      profile_image?: boolean;
      safety_score?: boolean;
      created_at?: boolean;
      updated_at?: boolean;
      username?: boolean;
      dob?: boolean;
      gender?: boolean;
      address_location?: boolean;
      address_city?: boolean;
      address_state?: boolean;
      address_country?: boolean;
      address_pincode?: boolean;
      emergency_contacts?: boolean;
      medical_blood_group?: boolean;
      medical_allergies?: boolean;
      medical_conditions?: boolean;
      medical_notes?: boolean;
      notif_journey_alerts?: boolean;
      notif_emergency_notifs?: boolean;
      notif_community_updates?: boolean;
      notif_email_notifications?: boolean;
      notif_sms_alerts?: boolean;
      notif_push_notifications?: boolean;
      priv_location_sharing?: boolean;
      priv_trusted_contacts?: boolean;
      priv_journey_history?: boolean;
      priv_anonymous_reports?: boolean;
      priv_profile_visibility?: boolean;
      membership?: boolean;
      last_password_change?: boolean;
    },
    ExtArgs["result"]["user"]
  >;

  export type UserSelectScalar = {
    id?: boolean;
    full_name?: boolean;
    email?: boolean;
    phone?: boolean;
    password_hash?: boolean;
    emergency_contact_name?: boolean;
    emergency_contact_number?: boolean;
    profile_image?: boolean;
    safety_score?: boolean;
    created_at?: boolean;
    updated_at?: boolean;
    username?: boolean;
    dob?: boolean;
    gender?: boolean;
    address_location?: boolean;
    address_city?: boolean;
    address_state?: boolean;
    address_country?: boolean;
    address_pincode?: boolean;
    emergency_contacts?: boolean;
    medical_blood_group?: boolean;
    medical_allergies?: boolean;
    medical_conditions?: boolean;
    medical_notes?: boolean;
    notif_journey_alerts?: boolean;
    notif_emergency_notifs?: boolean;
    notif_community_updates?: boolean;
    notif_email_notifications?: boolean;
    notif_sms_alerts?: boolean;
    notif_push_notifications?: boolean;
    priv_location_sharing?: boolean;
    priv_trusted_contacts?: boolean;
    priv_journey_history?: boolean;
    priv_anonymous_reports?: boolean;
    priv_profile_visibility?: boolean;
    membership?: boolean;
    last_password_change?: boolean;
  };

  export type UserOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    $Extensions.GetOmit<
      | "id"
      | "full_name"
      | "email"
      | "phone"
      | "password_hash"
      | "emergency_contact_name"
      | "emergency_contact_number"
      | "profile_image"
      | "safety_score"
      | "created_at"
      | "updated_at"
      | "username"
      | "dob"
      | "gender"
      | "address_location"
      | "address_city"
      | "address_state"
      | "address_country"
      | "address_pincode"
      | "emergency_contacts"
      | "medical_blood_group"
      | "medical_allergies"
      | "medical_conditions"
      | "medical_notes"
      | "notif_journey_alerts"
      | "notif_emergency_notifs"
      | "notif_community_updates"
      | "notif_email_notifications"
      | "notif_sms_alerts"
      | "notif_push_notifications"
      | "priv_location_sharing"
      | "priv_trusted_contacts"
      | "priv_journey_history"
      | "priv_anonymous_reports"
      | "priv_profile_visibility"
      | "membership"
      | "last_password_change",
      ExtArgs["result"]["user"]
    >;
  export type UserInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    login_histories?: boolean | User$login_historiesArgs<ExtArgs>;
    journeys?: boolean | User$journeysArgs<ExtArgs>;
    reports?: boolean | User$reportsArgs<ExtArgs>;
    notifications?: boolean | User$notificationsArgs<ExtArgs>;
    preferences?: boolean | User$preferencesArgs<ExtArgs>;
    ride_verifications?: boolean | User$ride_verificationsArgs<ExtArgs>;
    _count?: boolean | UserCountOutputTypeDefaultArgs<ExtArgs>;
  };
  export type UserIncludeCreateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {};
  export type UserIncludeUpdateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {};

  export type $UserPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "User";
    objects: {
      login_histories: Prisma.$LoginHistoryPayload<ExtArgs>[];
      journeys: Prisma.$JourneyPayload<ExtArgs>[];
      reports: Prisma.$ReportPayload<ExtArgs>[];
      notifications: Prisma.$NotificationPayload<ExtArgs>[];
      preferences: Prisma.$UserPreferencePayload<ExtArgs> | null;
      ride_verifications: Prisma.$RideVerificationPayload<ExtArgs>[];
    };
    scalars: $Extensions.GetPayloadResult<
      {
        id: string;
        full_name: string;
        email: string;
        phone: string;
        password_hash: string;
        emergency_contact_name: string | null;
        emergency_contact_number: string | null;
        profile_image: string | null;
        safety_score: number;
        created_at: Date;
        updated_at: Date;
        username: string | null;
        dob: string | null;
        gender: string | null;
        address_location: string | null;
        address_city: string | null;
        address_state: string | null;
        address_country: string | null;
        address_pincode: string | null;
        emergency_contacts: Prisma.JsonValue | null;
        medical_blood_group: string | null;
        medical_allergies: string | null;
        medical_conditions: string | null;
        medical_notes: string | null;
        notif_journey_alerts: boolean;
        notif_emergency_notifs: boolean;
        notif_community_updates: boolean;
        notif_email_notifications: boolean;
        notif_sms_alerts: boolean;
        notif_push_notifications: boolean;
        priv_location_sharing: boolean;
        priv_trusted_contacts: boolean;
        priv_journey_history: boolean;
        priv_anonymous_reports: boolean;
        priv_profile_visibility: boolean;
        membership: string;
        last_password_change: Date | null;
      },
      ExtArgs["result"]["user"]
    >;
    composites: {};
  };

  type UserGetPayload<S extends boolean | null | undefined | UserDefaultArgs> = $Result.GetResult<
    Prisma.$UserPayload,
    S
  >;

  type UserCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = Omit<
    UserFindManyArgs,
    "select" | "include" | "distinct" | "omit"
  > & {
    select?: UserCountAggregateInputType | true;
  };

  export interface UserDelegate<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>["model"]["User"]; meta: { name: "User" } };
    /**
     * Find zero or one User that matches the filter.
     * @param {UserFindUniqueArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends UserFindUniqueArgs>(
      args: SelectSubset<T, UserFindUniqueArgs<ExtArgs>>,
    ): Prisma__UserClient<
      $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find one User that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {UserFindUniqueOrThrowArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends UserFindUniqueOrThrowArgs>(
      args: SelectSubset<T, UserFindUniqueOrThrowArgs<ExtArgs>>,
    ): Prisma__UserClient<
      $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first User that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindFirstArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends UserFindFirstArgs>(
      args?: SelectSubset<T, UserFindFirstArgs<ExtArgs>>,
    ): Prisma__UserClient<
      $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first User that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindFirstOrThrowArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends UserFindFirstOrThrowArgs>(
      args?: SelectSubset<T, UserFindFirstOrThrowArgs<ExtArgs>>,
    ): Prisma__UserClient<
      $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find zero or more Users that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Users
     * const users = await prisma.user.findMany()
     *
     * // Get first 10 Users
     * const users = await prisma.user.findMany({ take: 10 })
     *
     * // Only select the `id`
     * const userWithIdOnly = await prisma.user.findMany({ select: { id: true } })
     *
     */
    findMany<T extends UserFindManyArgs>(
      args?: SelectSubset<T, UserFindManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>
    >;

    /**
     * Create a User.
     * @param {UserCreateArgs} args - Arguments to create a User.
     * @example
     * // Create one User
     * const User = await prisma.user.create({
     *   data: {
     *     // ... data to create a User
     *   }
     * })
     *
     */
    create<T extends UserCreateArgs>(
      args: SelectSubset<T, UserCreateArgs<ExtArgs>>,
    ): Prisma__UserClient<
      $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "create", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Create many Users.
     * @param {UserCreateManyArgs} args - Arguments to create many Users.
     * @example
     * // Create many Users
     * const user = await prisma.user.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     */
    createMany<T extends UserCreateManyArgs>(
      args?: SelectSubset<T, UserCreateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Create many Users and returns the data saved in the database.
     * @param {UserCreateManyAndReturnArgs} args - Arguments to create many Users.
     * @example
     * // Create many Users
     * const user = await prisma.user.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Create many Users and only return the `id`
     * const userWithIdOnly = await prisma.user.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    createManyAndReturn<T extends UserCreateManyAndReturnArgs>(
      args?: SelectSubset<T, UserCreateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>
    >;

    /**
     * Delete a User.
     * @param {UserDeleteArgs} args - Arguments to delete one User.
     * @example
     * // Delete one User
     * const User = await prisma.user.delete({
     *   where: {
     *     // ... filter to delete one User
     *   }
     * })
     *
     */
    delete<T extends UserDeleteArgs>(
      args: SelectSubset<T, UserDeleteArgs<ExtArgs>>,
    ): Prisma__UserClient<
      $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "delete", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Update one User.
     * @param {UserUpdateArgs} args - Arguments to update one User.
     * @example
     * // Update one User
     * const user = await prisma.user.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    update<T extends UserUpdateArgs>(
      args: SelectSubset<T, UserUpdateArgs<ExtArgs>>,
    ): Prisma__UserClient<
      $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "update", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Delete zero or more Users.
     * @param {UserDeleteManyArgs} args - Arguments to filter Users to delete.
     * @example
     * // Delete a few Users
     * const { count } = await prisma.user.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     *
     */
    deleteMany<T extends UserDeleteManyArgs>(
      args?: SelectSubset<T, UserDeleteManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Users
     * const user = await prisma.user.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    updateMany<T extends UserUpdateManyArgs>(
      args: SelectSubset<T, UserUpdateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more Users and returns the data updated in the database.
     * @param {UserUpdateManyAndReturnArgs} args - Arguments to update many Users.
     * @example
     * // Update many Users
     * const user = await prisma.user.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Update zero or more Users and only return the `id`
     * const userWithIdOnly = await prisma.user.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    updateManyAndReturn<T extends UserUpdateManyAndReturnArgs>(
      args: SelectSubset<T, UserUpdateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>
    >;

    /**
     * Create or update one User.
     * @param {UserUpsertArgs} args - Arguments to update or create a User.
     * @example
     * // Update or create a User
     * const user = await prisma.user.upsert({
     *   create: {
     *     // ... data to create a User
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the User we want to update
     *   }
     * })
     */
    upsert<T extends UserUpsertArgs>(
      args: SelectSubset<T, UserUpsertArgs<ExtArgs>>,
    ): Prisma__UserClient<
      $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Count the number of Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserCountArgs} args - Arguments to filter Users to count.
     * @example
     * // Count the number of Users
     * const count = await prisma.user.count({
     *   where: {
     *     // ... the filter for the Users we want to count
     *   }
     * })
     **/
    count<T extends UserCountArgs>(
      args?: Subset<T, UserCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<"select", any>
        ? T["select"] extends true
          ? number
          : GetScalarType<T["select"], UserCountAggregateOutputType>
        : number
    >;

    /**
     * Allows you to perform aggregations operations on a User.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
     **/
    aggregate<T extends UserAggregateArgs>(
      args: Subset<T, UserAggregateArgs>,
    ): Prisma.PrismaPromise<GetUserAggregateType<T>>;

    /**
     * Group by User.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     *
     **/
    groupBy<
      T extends UserGroupByArgs,
      HasSelectOrTake extends Or<Extends<"skip", Keys<T>>, Extends<"take", Keys<T>>>,
      OrderByArg extends (True extends HasSelectOrTake
        ? { orderBy: UserGroupByArgs["orderBy"] }
        : { orderBy?: UserGroupByArgs["orderBy"] }),
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T["orderBy"]>>>,
      ByFields extends MaybeTupleToUnion<T["by"]>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T["having"]>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends (T["by"] extends never[] ? True : False),
      InputErrors extends (ByEmpty extends True
        ? `Error: "by" must not be empty.`
        : HavingValid extends False
          ? {
              [P in HavingFields]: P extends ByFields
                ? never
                : P extends string
                  ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
                  : [Error, "Field ", P, ` in "having" needs to be provided in "by"`];
            }[HavingFields]
          : "take" extends Keys<T>
            ? "orderBy" extends Keys<T>
              ? ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]
              : 'Error: If you provide "take", you also need to provide "orderBy"'
            : "skip" extends Keys<T>
              ? "orderBy" extends Keys<T>
                ? ByValid extends True
                  ? {}
                  : {
                      [P in OrderFields]: P extends ByFields
                        ? never
                        : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                    }[OrderFields]
                : 'Error: If you provide "skip", you also need to provide "orderBy"'
              : ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]),
    >(
      args: SubsetIntersection<T, UserGroupByArgs, OrderByArg> & InputErrors,
    ): {} extends InputErrors ? GetUserGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    /**
     * Fields of the User model
     */
    readonly fields: UserFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for User.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__UserClient<
    T,
    Null = never,
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    login_histories<T extends User$login_historiesArgs<ExtArgs> = {}>(
      args?: Subset<T, User$login_historiesArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      | $Result.GetResult<Prisma.$LoginHistoryPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>
      | Null
    >;
    journeys<T extends User$journeysArgs<ExtArgs> = {}>(
      args?: Subset<T, User$journeysArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<Prisma.$JourneyPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null
    >;
    reports<T extends User$reportsArgs<ExtArgs> = {}>(
      args?: Subset<T, User$reportsArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<Prisma.$ReportPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null
    >;
    notifications<T extends User$notificationsArgs<ExtArgs> = {}>(
      args?: Subset<T, User$notificationsArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      | $Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>
      | Null
    >;
    preferences<T extends User$preferencesArgs<ExtArgs> = {}>(
      args?: Subset<T, User$preferencesArgs<ExtArgs>>,
    ): Prisma__UserPreferenceClient<
      $Result.GetResult<
        Prisma.$UserPreferencePayload<ExtArgs>,
        T,
        "findUniqueOrThrow",
        GlobalOmitOptions
      > | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;
    ride_verifications<T extends User$ride_verificationsArgs<ExtArgs> = {}>(
      args?: Subset<T, User$ride_verificationsArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      | $Result.GetResult<
          Prisma.$RideVerificationPayload<ExtArgs>,
          T,
          "findMany",
          GlobalOmitOptions
        >
      | Null
    >;
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(
      onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null,
      onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null,
    ): $Utils.JsPromise<TResult1 | TResult2>;
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(
      onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null,
    ): $Utils.JsPromise<T | TResult>;
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>;
  }

  /**
   * Fields of the User model
   */
  interface UserFieldRefs {
    readonly id: FieldRef<"User", "String">;
    readonly full_name: FieldRef<"User", "String">;
    readonly email: FieldRef<"User", "String">;
    readonly phone: FieldRef<"User", "String">;
    readonly password_hash: FieldRef<"User", "String">;
    readonly emergency_contact_name: FieldRef<"User", "String">;
    readonly emergency_contact_number: FieldRef<"User", "String">;
    readonly profile_image: FieldRef<"User", "String">;
    readonly safety_score: FieldRef<"User", "Int">;
    readonly created_at: FieldRef<"User", "DateTime">;
    readonly updated_at: FieldRef<"User", "DateTime">;
    readonly username: FieldRef<"User", "String">;
    readonly dob: FieldRef<"User", "String">;
    readonly gender: FieldRef<"User", "String">;
    readonly address_location: FieldRef<"User", "String">;
    readonly address_city: FieldRef<"User", "String">;
    readonly address_state: FieldRef<"User", "String">;
    readonly address_country: FieldRef<"User", "String">;
    readonly address_pincode: FieldRef<"User", "String">;
    readonly emergency_contacts: FieldRef<"User", "Json">;
    readonly medical_blood_group: FieldRef<"User", "String">;
    readonly medical_allergies: FieldRef<"User", "String">;
    readonly medical_conditions: FieldRef<"User", "String">;
    readonly medical_notes: FieldRef<"User", "String">;
    readonly notif_journey_alerts: FieldRef<"User", "Boolean">;
    readonly notif_emergency_notifs: FieldRef<"User", "Boolean">;
    readonly notif_community_updates: FieldRef<"User", "Boolean">;
    readonly notif_email_notifications: FieldRef<"User", "Boolean">;
    readonly notif_sms_alerts: FieldRef<"User", "Boolean">;
    readonly notif_push_notifications: FieldRef<"User", "Boolean">;
    readonly priv_location_sharing: FieldRef<"User", "Boolean">;
    readonly priv_trusted_contacts: FieldRef<"User", "Boolean">;
    readonly priv_journey_history: FieldRef<"User", "Boolean">;
    readonly priv_anonymous_reports: FieldRef<"User", "Boolean">;
    readonly priv_profile_visibility: FieldRef<"User", "Boolean">;
    readonly membership: FieldRef<"User", "String">;
    readonly last_password_change: FieldRef<"User", "DateTime">;
  }

  // Custom InputTypes
  /**
   * User findUnique
   */
  export type UserFindUniqueArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null;
    /**
     * Filter, which User to fetch.
     */
    where: UserWhereUniqueInput;
  };

  /**
   * User findUniqueOrThrow
   */
  export type UserFindUniqueOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null;
    /**
     * Filter, which User to fetch.
     */
    where: UserWhereUniqueInput;
  };

  /**
   * User findFirst
   */
  export type UserFindFirstArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null;
    /**
     * Filter, which User to fetch.
     */
    where?: UserWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for Users.
     */
    cursor?: UserWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Users from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Users.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of Users.
     */
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[];
  };

  /**
   * User findFirstOrThrow
   */
  export type UserFindFirstOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null;
    /**
     * Filter, which User to fetch.
     */
    where?: UserWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for Users.
     */
    cursor?: UserWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Users from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Users.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of Users.
     */
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[];
  };

  /**
   * User findMany
   */
  export type UserFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    {
      /**
       * Select specific fields to fetch from the User
       */
      select?: UserSelect<ExtArgs> | null;
      /**
       * Omit specific fields from the User
       */
      omit?: UserOmit<ExtArgs> | null;
      /**
       * Choose, which related nodes to fetch as well
       */
      include?: UserInclude<ExtArgs> | null;
      /**
       * Filter, which Users to fetch.
       */
      where?: UserWhereInput;
      /**
       * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
       *
       * Determine the order of Users to fetch.
       */
      orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[];
      /**
       * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
       *
       * Sets the position for listing Users.
       */
      cursor?: UserWhereUniqueInput;
      /**
       * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
       *
       * Take `±n` Users from the position of the cursor.
       */
      take?: number;
      /**
       * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
       *
       * Skip the first `n` Users.
       */
      skip?: number;
      distinct?: UserScalarFieldEnum | UserScalarFieldEnum[];
    };

  /**
   * User create
   */
  export type UserCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null;
    /**
     * The data needed to create a User.
     */
    data: XOR<UserCreateInput, UserUncheckedCreateInput>;
  };

  /**
   * User createMany
   */
  export type UserCreateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to create many Users.
     */
    data: UserCreateManyInput | UserCreateManyInput[];
    skipDuplicates?: boolean;
  };

  /**
   * User createManyAndReturn
   */
  export type UserCreateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelectCreateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null;
    /**
     * The data used to create many Users.
     */
    data: UserCreateManyInput | UserCreateManyInput[];
    skipDuplicates?: boolean;
  };

  /**
   * User update
   */
  export type UserUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null;
    /**
     * The data needed to update a User.
     */
    data: XOR<UserUpdateInput, UserUncheckedUpdateInput>;
    /**
     * Choose, which User to update.
     */
    where: UserWhereUniqueInput;
  };

  /**
   * User updateMany
   */
  export type UserUpdateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to update Users.
     */
    data: XOR<UserUpdateManyMutationInput, UserUncheckedUpdateManyInput>;
    /**
     * Filter which Users to update
     */
    where?: UserWhereInput;
    /**
     * Limit how many Users to update.
     */
    limit?: number;
  };

  /**
   * User updateManyAndReturn
   */
  export type UserUpdateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelectUpdateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null;
    /**
     * The data used to update Users.
     */
    data: XOR<UserUpdateManyMutationInput, UserUncheckedUpdateManyInput>;
    /**
     * Filter which Users to update
     */
    where?: UserWhereInput;
    /**
     * Limit how many Users to update.
     */
    limit?: number;
  };

  /**
   * User upsert
   */
  export type UserUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null;
    /**
     * The filter to search for the User to update in case it exists.
     */
    where: UserWhereUniqueInput;
    /**
     * In case the User found by the `where` argument doesn't exist, create a new User with this data.
     */
    create: XOR<UserCreateInput, UserUncheckedCreateInput>;
    /**
     * In case the User was found with the provided `where` argument, update it with this data.
     */
    update: XOR<UserUpdateInput, UserUncheckedUpdateInput>;
  };

  /**
   * User delete
   */
  export type UserDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null;
    /**
     * Filter which User to delete.
     */
    where: UserWhereUniqueInput;
  };

  /**
   * User deleteMany
   */
  export type UserDeleteManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which Users to delete
     */
    where?: UserWhereInput;
    /**
     * Limit how many Users to delete.
     */
    limit?: number;
  };

  /**
   * User.login_histories
   */
  export type User$login_historiesArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the LoginHistory
     */
    select?: LoginHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the LoginHistory
     */
    omit?: LoginHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginHistoryInclude<ExtArgs> | null;
    where?: LoginHistoryWhereInput;
    orderBy?: LoginHistoryOrderByWithRelationInput | LoginHistoryOrderByWithRelationInput[];
    cursor?: LoginHistoryWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: LoginHistoryScalarFieldEnum | LoginHistoryScalarFieldEnum[];
  };

  /**
   * User.journeys
   */
  export type User$journeysArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Journey
     */
    select?: JourneySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Journey
     */
    omit?: JourneyOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: JourneyInclude<ExtArgs> | null;
    where?: JourneyWhereInput;
    orderBy?: JourneyOrderByWithRelationInput | JourneyOrderByWithRelationInput[];
    cursor?: JourneyWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: JourneyScalarFieldEnum | JourneyScalarFieldEnum[];
  };

  /**
   * User.reports
   */
  export type User$reportsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    {
      /**
       * Select specific fields to fetch from the Report
       */
      select?: ReportSelect<ExtArgs> | null;
      /**
       * Omit specific fields from the Report
       */
      omit?: ReportOmit<ExtArgs> | null;
      /**
       * Choose, which related nodes to fetch as well
       */
      include?: ReportInclude<ExtArgs> | null;
      where?: ReportWhereInput;
      orderBy?: ReportOrderByWithRelationInput | ReportOrderByWithRelationInput[];
      cursor?: ReportWhereUniqueInput;
      take?: number;
      skip?: number;
      distinct?: ReportScalarFieldEnum | ReportScalarFieldEnum[];
    };

  /**
   * User.notifications
   */
  export type User$notificationsArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null;
    where?: NotificationWhereInput;
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[];
    cursor?: NotificationWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[];
  };

  /**
   * User.preferences
   */
  export type User$preferencesArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null;
    where?: UserPreferenceWhereInput;
  };

  /**
   * User.ride_verifications
   */
  export type User$ride_verificationsArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the RideVerification
     */
    select?: RideVerificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the RideVerification
     */
    omit?: RideVerificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RideVerificationInclude<ExtArgs> | null;
    where?: RideVerificationWhereInput;
    orderBy?: RideVerificationOrderByWithRelationInput | RideVerificationOrderByWithRelationInput[];
    cursor?: RideVerificationWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: RideVerificationScalarFieldEnum | RideVerificationScalarFieldEnum[];
  };

  /**
   * User without action
   */
  export type UserDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    {
      /**
       * Select specific fields to fetch from the User
       */
      select?: UserSelect<ExtArgs> | null;
      /**
       * Omit specific fields from the User
       */
      omit?: UserOmit<ExtArgs> | null;
      /**
       * Choose, which related nodes to fetch as well
       */
      include?: UserInclude<ExtArgs> | null;
    };

  /**
   * Model Session
   */

  export type AggregateSession = {
    _count: SessionCountAggregateOutputType | null;
    _min: SessionMinAggregateOutputType | null;
    _max: SessionMaxAggregateOutputType | null;
  };

  export type SessionMinAggregateOutputType = {
    id: string | null;
    user_id: string | null;
    token: string | null;
    expires: Date | null;
    created_at: Date | null;
  };

  export type SessionMaxAggregateOutputType = {
    id: string | null;
    user_id: string | null;
    token: string | null;
    expires: Date | null;
    created_at: Date | null;
  };

  export type SessionCountAggregateOutputType = {
    id: number;
    user_id: number;
    token: number;
    expires: number;
    created_at: number;
    _all: number;
  };

  export type SessionMinAggregateInputType = {
    id?: true;
    user_id?: true;
    token?: true;
    expires?: true;
    created_at?: true;
  };

  export type SessionMaxAggregateInputType = {
    id?: true;
    user_id?: true;
    token?: true;
    expires?: true;
    created_at?: true;
  };

  export type SessionCountAggregateInputType = {
    id?: true;
    user_id?: true;
    token?: true;
    expires?: true;
    created_at?: true;
    _all?: true;
  };

  export type SessionAggregateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which Session to aggregate.
     */
    where?: SessionWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Sessions to fetch.
     */
    orderBy?: SessionOrderByWithRelationInput | SessionOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the start position
     */
    cursor?: SessionWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Sessions from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Sessions.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Count returned Sessions
     **/
    _count?: true | SessionCountAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the minimum value
     **/
    _min?: SessionMinAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the maximum value
     **/
    _max?: SessionMaxAggregateInputType;
  };

  export type GetSessionAggregateType<T extends SessionAggregateArgs> = {
    [P in keyof T & keyof AggregateSession]: P extends "_count" | "count"
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateSession[P]>
      : GetScalarType<T[P], AggregateSession[P]>;
  };

  export type SessionGroupByArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    where?: SessionWhereInput;
    orderBy?: SessionOrderByWithAggregationInput | SessionOrderByWithAggregationInput[];
    by: SessionScalarFieldEnum[] | SessionScalarFieldEnum;
    having?: SessionScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: SessionCountAggregateInputType | true;
    _min?: SessionMinAggregateInputType;
    _max?: SessionMaxAggregateInputType;
  };

  export type SessionGroupByOutputType = {
    id: string;
    user_id: string;
    token: string;
    expires: Date;
    created_at: Date;
    _count: SessionCountAggregateOutputType | null;
    _min: SessionMinAggregateOutputType | null;
    _max: SessionMaxAggregateOutputType | null;
  };

  type GetSessionGroupByPayload<T extends SessionGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<SessionGroupByOutputType, T["by"]> & {
        [P in keyof T & keyof SessionGroupByOutputType]: P extends "_count"
          ? T[P] extends boolean
            ? number
            : GetScalarType<T[P], SessionGroupByOutputType[P]>
          : GetScalarType<T[P], SessionGroupByOutputType[P]>;
      }
    >
  >;

  export type SessionSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    $Extensions.GetSelect<
      {
        id?: boolean;
        user_id?: boolean;
        token?: boolean;
        expires?: boolean;
        created_at?: boolean;
      },
      ExtArgs["result"]["session"]
    >;

  export type SessionSelectCreateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      token?: boolean;
      expires?: boolean;
      created_at?: boolean;
    },
    ExtArgs["result"]["session"]
  >;

  export type SessionSelectUpdateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      token?: boolean;
      expires?: boolean;
      created_at?: boolean;
    },
    ExtArgs["result"]["session"]
  >;

  export type SessionSelectScalar = {
    id?: boolean;
    user_id?: boolean;
    token?: boolean;
    expires?: boolean;
    created_at?: boolean;
  };

  export type SessionOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    $Extensions.GetOmit<
      "id" | "user_id" | "token" | "expires" | "created_at",
      ExtArgs["result"]["session"]
    >;

  export type $SessionPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    {
      name: "Session";
      objects: {};
      scalars: $Extensions.GetPayloadResult<
        {
          id: string;
          user_id: string;
          token: string;
          expires: Date;
          created_at: Date;
        },
        ExtArgs["result"]["session"]
      >;
      composites: {};
    };

  type SessionGetPayload<S extends boolean | null | undefined | SessionDefaultArgs> =
    $Result.GetResult<Prisma.$SessionPayload, S>;

  type SessionCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = Omit<
    SessionFindManyArgs,
    "select" | "include" | "distinct" | "omit"
  > & {
    select?: SessionCountAggregateInputType | true;
  };

  export interface SessionDelegate<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>["model"]["Session"]; meta: { name: "Session" } };
    /**
     * Find zero or one Session that matches the filter.
     * @param {SessionFindUniqueArgs} args - Arguments to find a Session
     * @example
     * // Get one Session
     * const session = await prisma.session.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends SessionFindUniqueArgs>(
      args: SelectSubset<T, SessionFindUniqueArgs<ExtArgs>>,
    ): Prisma__SessionClient<
      $Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find one Session that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {SessionFindUniqueOrThrowArgs} args - Arguments to find a Session
     * @example
     * // Get one Session
     * const session = await prisma.session.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends SessionFindUniqueOrThrowArgs>(
      args: SelectSubset<T, SessionFindUniqueOrThrowArgs<ExtArgs>>,
    ): Prisma__SessionClient<
      $Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first Session that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionFindFirstArgs} args - Arguments to find a Session
     * @example
     * // Get one Session
     * const session = await prisma.session.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends SessionFindFirstArgs>(
      args?: SelectSubset<T, SessionFindFirstArgs<ExtArgs>>,
    ): Prisma__SessionClient<
      $Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first Session that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionFindFirstOrThrowArgs} args - Arguments to find a Session
     * @example
     * // Get one Session
     * const session = await prisma.session.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends SessionFindFirstOrThrowArgs>(
      args?: SelectSubset<T, SessionFindFirstOrThrowArgs<ExtArgs>>,
    ): Prisma__SessionClient<
      $Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find zero or more Sessions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Sessions
     * const sessions = await prisma.session.findMany()
     *
     * // Get first 10 Sessions
     * const sessions = await prisma.session.findMany({ take: 10 })
     *
     * // Only select the `id`
     * const sessionWithIdOnly = await prisma.session.findMany({ select: { id: true } })
     *
     */
    findMany<T extends SessionFindManyArgs>(
      args?: SelectSubset<T, SessionFindManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>
    >;

    /**
     * Create a Session.
     * @param {SessionCreateArgs} args - Arguments to create a Session.
     * @example
     * // Create one Session
     * const Session = await prisma.session.create({
     *   data: {
     *     // ... data to create a Session
     *   }
     * })
     *
     */
    create<T extends SessionCreateArgs>(
      args: SelectSubset<T, SessionCreateArgs<ExtArgs>>,
    ): Prisma__SessionClient<
      $Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "create", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Create many Sessions.
     * @param {SessionCreateManyArgs} args - Arguments to create many Sessions.
     * @example
     * // Create many Sessions
     * const session = await prisma.session.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     */
    createMany<T extends SessionCreateManyArgs>(
      args?: SelectSubset<T, SessionCreateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Create many Sessions and returns the data saved in the database.
     * @param {SessionCreateManyAndReturnArgs} args - Arguments to create many Sessions.
     * @example
     * // Create many Sessions
     * const session = await prisma.session.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Create many Sessions and only return the `id`
     * const sessionWithIdOnly = await prisma.session.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    createManyAndReturn<T extends SessionCreateManyAndReturnArgs>(
      args?: SelectSubset<T, SessionCreateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<
        Prisma.$SessionPayload<ExtArgs>,
        T,
        "createManyAndReturn",
        GlobalOmitOptions
      >
    >;

    /**
     * Delete a Session.
     * @param {SessionDeleteArgs} args - Arguments to delete one Session.
     * @example
     * // Delete one Session
     * const Session = await prisma.session.delete({
     *   where: {
     *     // ... filter to delete one Session
     *   }
     * })
     *
     */
    delete<T extends SessionDeleteArgs>(
      args: SelectSubset<T, SessionDeleteArgs<ExtArgs>>,
    ): Prisma__SessionClient<
      $Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "delete", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Update one Session.
     * @param {SessionUpdateArgs} args - Arguments to update one Session.
     * @example
     * // Update one Session
     * const session = await prisma.session.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    update<T extends SessionUpdateArgs>(
      args: SelectSubset<T, SessionUpdateArgs<ExtArgs>>,
    ): Prisma__SessionClient<
      $Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "update", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Delete zero or more Sessions.
     * @param {SessionDeleteManyArgs} args - Arguments to filter Sessions to delete.
     * @example
     * // Delete a few Sessions
     * const { count } = await prisma.session.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     *
     */
    deleteMany<T extends SessionDeleteManyArgs>(
      args?: SelectSubset<T, SessionDeleteManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more Sessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Sessions
     * const session = await prisma.session.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    updateMany<T extends SessionUpdateManyArgs>(
      args: SelectSubset<T, SessionUpdateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more Sessions and returns the data updated in the database.
     * @param {SessionUpdateManyAndReturnArgs} args - Arguments to update many Sessions.
     * @example
     * // Update many Sessions
     * const session = await prisma.session.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Update zero or more Sessions and only return the `id`
     * const sessionWithIdOnly = await prisma.session.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    updateManyAndReturn<T extends SessionUpdateManyAndReturnArgs>(
      args: SelectSubset<T, SessionUpdateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<
        Prisma.$SessionPayload<ExtArgs>,
        T,
        "updateManyAndReturn",
        GlobalOmitOptions
      >
    >;

    /**
     * Create or update one Session.
     * @param {SessionUpsertArgs} args - Arguments to update or create a Session.
     * @example
     * // Update or create a Session
     * const session = await prisma.session.upsert({
     *   create: {
     *     // ... data to create a Session
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Session we want to update
     *   }
     * })
     */
    upsert<T extends SessionUpsertArgs>(
      args: SelectSubset<T, SessionUpsertArgs<ExtArgs>>,
    ): Prisma__SessionClient<
      $Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Count the number of Sessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionCountArgs} args - Arguments to filter Sessions to count.
     * @example
     * // Count the number of Sessions
     * const count = await prisma.session.count({
     *   where: {
     *     // ... the filter for the Sessions we want to count
     *   }
     * })
     **/
    count<T extends SessionCountArgs>(
      args?: Subset<T, SessionCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<"select", any>
        ? T["select"] extends true
          ? number
          : GetScalarType<T["select"], SessionCountAggregateOutputType>
        : number
    >;

    /**
     * Allows you to perform aggregations operations on a Session.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
     **/
    aggregate<T extends SessionAggregateArgs>(
      args: Subset<T, SessionAggregateArgs>,
    ): Prisma.PrismaPromise<GetSessionAggregateType<T>>;

    /**
     * Group by Session.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     *
     **/
    groupBy<
      T extends SessionGroupByArgs,
      HasSelectOrTake extends Or<Extends<"skip", Keys<T>>, Extends<"take", Keys<T>>>,
      OrderByArg extends (True extends HasSelectOrTake
        ? { orderBy: SessionGroupByArgs["orderBy"] }
        : { orderBy?: SessionGroupByArgs["orderBy"] }),
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T["orderBy"]>>>,
      ByFields extends MaybeTupleToUnion<T["by"]>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T["having"]>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends (T["by"] extends never[] ? True : False),
      InputErrors extends (ByEmpty extends True
        ? `Error: "by" must not be empty.`
        : HavingValid extends False
          ? {
              [P in HavingFields]: P extends ByFields
                ? never
                : P extends string
                  ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
                  : [Error, "Field ", P, ` in "having" needs to be provided in "by"`];
            }[HavingFields]
          : "take" extends Keys<T>
            ? "orderBy" extends Keys<T>
              ? ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]
              : 'Error: If you provide "take", you also need to provide "orderBy"'
            : "skip" extends Keys<T>
              ? "orderBy" extends Keys<T>
                ? ByValid extends True
                  ? {}
                  : {
                      [P in OrderFields]: P extends ByFields
                        ? never
                        : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                    }[OrderFields]
                : 'Error: If you provide "skip", you also need to provide "orderBy"'
              : ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]),
    >(
      args: SubsetIntersection<T, SessionGroupByArgs, OrderByArg> & InputErrors,
    ): {} extends InputErrors ? GetSessionGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    /**
     * Fields of the Session model
     */
    readonly fields: SessionFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Session.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__SessionClient<
    T,
    Null = never,
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(
      onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null,
      onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null,
    ): $Utils.JsPromise<TResult1 | TResult2>;
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(
      onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null,
    ): $Utils.JsPromise<T | TResult>;
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>;
  }

  /**
   * Fields of the Session model
   */
  interface SessionFieldRefs {
    readonly id: FieldRef<"Session", "String">;
    readonly user_id: FieldRef<"Session", "String">;
    readonly token: FieldRef<"Session", "String">;
    readonly expires: FieldRef<"Session", "DateTime">;
    readonly created_at: FieldRef<"Session", "DateTime">;
  }

  // Custom InputTypes
  /**
   * Session findUnique
   */
  export type SessionFindUniqueArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null;
    /**
     * Filter, which Session to fetch.
     */
    where: SessionWhereUniqueInput;
  };

  /**
   * Session findUniqueOrThrow
   */
  export type SessionFindUniqueOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null;
    /**
     * Filter, which Session to fetch.
     */
    where: SessionWhereUniqueInput;
  };

  /**
   * Session findFirst
   */
  export type SessionFindFirstArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null;
    /**
     * Filter, which Session to fetch.
     */
    where?: SessionWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Sessions to fetch.
     */
    orderBy?: SessionOrderByWithRelationInput | SessionOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for Sessions.
     */
    cursor?: SessionWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Sessions from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Sessions.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of Sessions.
     */
    distinct?: SessionScalarFieldEnum | SessionScalarFieldEnum[];
  };

  /**
   * Session findFirstOrThrow
   */
  export type SessionFindFirstOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null;
    /**
     * Filter, which Session to fetch.
     */
    where?: SessionWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Sessions to fetch.
     */
    orderBy?: SessionOrderByWithRelationInput | SessionOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for Sessions.
     */
    cursor?: SessionWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Sessions from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Sessions.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of Sessions.
     */
    distinct?: SessionScalarFieldEnum | SessionScalarFieldEnum[];
  };

  /**
   * Session findMany
   */
  export type SessionFindManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null;
    /**
     * Filter, which Sessions to fetch.
     */
    where?: SessionWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Sessions to fetch.
     */
    orderBy?: SessionOrderByWithRelationInput | SessionOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for listing Sessions.
     */
    cursor?: SessionWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Sessions from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Sessions.
     */
    skip?: number;
    distinct?: SessionScalarFieldEnum | SessionScalarFieldEnum[];
  };

  /**
   * Session create
   */
  export type SessionCreateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null;
    /**
     * The data needed to create a Session.
     */
    data: XOR<SessionCreateInput, SessionUncheckedCreateInput>;
  };

  /**
   * Session createMany
   */
  export type SessionCreateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to create many Sessions.
     */
    data: SessionCreateManyInput | SessionCreateManyInput[];
    skipDuplicates?: boolean;
  };

  /**
   * Session createManyAndReturn
   */
  export type SessionCreateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelectCreateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null;
    /**
     * The data used to create many Sessions.
     */
    data: SessionCreateManyInput | SessionCreateManyInput[];
    skipDuplicates?: boolean;
  };

  /**
   * Session update
   */
  export type SessionUpdateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null;
    /**
     * The data needed to update a Session.
     */
    data: XOR<SessionUpdateInput, SessionUncheckedUpdateInput>;
    /**
     * Choose, which Session to update.
     */
    where: SessionWhereUniqueInput;
  };

  /**
   * Session updateMany
   */
  export type SessionUpdateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to update Sessions.
     */
    data: XOR<SessionUpdateManyMutationInput, SessionUncheckedUpdateManyInput>;
    /**
     * Filter which Sessions to update
     */
    where?: SessionWhereInput;
    /**
     * Limit how many Sessions to update.
     */
    limit?: number;
  };

  /**
   * Session updateManyAndReturn
   */
  export type SessionUpdateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelectUpdateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null;
    /**
     * The data used to update Sessions.
     */
    data: XOR<SessionUpdateManyMutationInput, SessionUncheckedUpdateManyInput>;
    /**
     * Filter which Sessions to update
     */
    where?: SessionWhereInput;
    /**
     * Limit how many Sessions to update.
     */
    limit?: number;
  };

  /**
   * Session upsert
   */
  export type SessionUpsertArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null;
    /**
     * The filter to search for the Session to update in case it exists.
     */
    where: SessionWhereUniqueInput;
    /**
     * In case the Session found by the `where` argument doesn't exist, create a new Session with this data.
     */
    create: XOR<SessionCreateInput, SessionUncheckedCreateInput>;
    /**
     * In case the Session was found with the provided `where` argument, update it with this data.
     */
    update: XOR<SessionUpdateInput, SessionUncheckedUpdateInput>;
  };

  /**
   * Session delete
   */
  export type SessionDeleteArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null;
    /**
     * Filter which Session to delete.
     */
    where: SessionWhereUniqueInput;
  };

  /**
   * Session deleteMany
   */
  export type SessionDeleteManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which Sessions to delete
     */
    where?: SessionWhereInput;
    /**
     * Limit how many Sessions to delete.
     */
    limit?: number;
  };

  /**
   * Session without action
   */
  export type SessionDefaultArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null;
  };

  /**
   * Model LoginHistory
   */

  export type AggregateLoginHistory = {
    _count: LoginHistoryCountAggregateOutputType | null;
    _min: LoginHistoryMinAggregateOutputType | null;
    _max: LoginHistoryMaxAggregateOutputType | null;
  };

  export type LoginHistoryMinAggregateOutputType = {
    id: string | null;
    user_id: string | null;
    ip_address: string | null;
    device: string | null;
    browser: string | null;
    location: string | null;
    login_time: Date | null;
  };

  export type LoginHistoryMaxAggregateOutputType = {
    id: string | null;
    user_id: string | null;
    ip_address: string | null;
    device: string | null;
    browser: string | null;
    location: string | null;
    login_time: Date | null;
  };

  export type LoginHistoryCountAggregateOutputType = {
    id: number;
    user_id: number;
    ip_address: number;
    device: number;
    browser: number;
    location: number;
    login_time: number;
    _all: number;
  };

  export type LoginHistoryMinAggregateInputType = {
    id?: true;
    user_id?: true;
    ip_address?: true;
    device?: true;
    browser?: true;
    location?: true;
    login_time?: true;
  };

  export type LoginHistoryMaxAggregateInputType = {
    id?: true;
    user_id?: true;
    ip_address?: true;
    device?: true;
    browser?: true;
    location?: true;
    login_time?: true;
  };

  export type LoginHistoryCountAggregateInputType = {
    id?: true;
    user_id?: true;
    ip_address?: true;
    device?: true;
    browser?: true;
    location?: true;
    login_time?: true;
    _all?: true;
  };

  export type LoginHistoryAggregateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which LoginHistory to aggregate.
     */
    where?: LoginHistoryWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of LoginHistories to fetch.
     */
    orderBy?: LoginHistoryOrderByWithRelationInput | LoginHistoryOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the start position
     */
    cursor?: LoginHistoryWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` LoginHistories from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` LoginHistories.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Count returned LoginHistories
     **/
    _count?: true | LoginHistoryCountAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the minimum value
     **/
    _min?: LoginHistoryMinAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the maximum value
     **/
    _max?: LoginHistoryMaxAggregateInputType;
  };

  export type GetLoginHistoryAggregateType<T extends LoginHistoryAggregateArgs> = {
    [P in keyof T & keyof AggregateLoginHistory]: P extends "_count" | "count"
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateLoginHistory[P]>
      : GetScalarType<T[P], AggregateLoginHistory[P]>;
  };

  export type LoginHistoryGroupByArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    where?: LoginHistoryWhereInput;
    orderBy?: LoginHistoryOrderByWithAggregationInput | LoginHistoryOrderByWithAggregationInput[];
    by: LoginHistoryScalarFieldEnum[] | LoginHistoryScalarFieldEnum;
    having?: LoginHistoryScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: LoginHistoryCountAggregateInputType | true;
    _min?: LoginHistoryMinAggregateInputType;
    _max?: LoginHistoryMaxAggregateInputType;
  };

  export type LoginHistoryGroupByOutputType = {
    id: string;
    user_id: string;
    ip_address: string | null;
    device: string | null;
    browser: string | null;
    location: string | null;
    login_time: Date;
    _count: LoginHistoryCountAggregateOutputType | null;
    _min: LoginHistoryMinAggregateOutputType | null;
    _max: LoginHistoryMaxAggregateOutputType | null;
  };

  type GetLoginHistoryGroupByPayload<T extends LoginHistoryGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<LoginHistoryGroupByOutputType, T["by"]> & {
        [P in keyof T & keyof LoginHistoryGroupByOutputType]: P extends "_count"
          ? T[P] extends boolean
            ? number
            : GetScalarType<T[P], LoginHistoryGroupByOutputType[P]>
          : GetScalarType<T[P], LoginHistoryGroupByOutputType[P]>;
      }
    >
  >;

  export type LoginHistorySelect<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      ip_address?: boolean;
      device?: boolean;
      browser?: boolean;
      location?: boolean;
      login_time?: boolean;
      user?: boolean | UserDefaultArgs<ExtArgs>;
    },
    ExtArgs["result"]["loginHistory"]
  >;

  export type LoginHistorySelectCreateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      ip_address?: boolean;
      device?: boolean;
      browser?: boolean;
      location?: boolean;
      login_time?: boolean;
      user?: boolean | UserDefaultArgs<ExtArgs>;
    },
    ExtArgs["result"]["loginHistory"]
  >;

  export type LoginHistorySelectUpdateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      ip_address?: boolean;
      device?: boolean;
      browser?: boolean;
      location?: boolean;
      login_time?: boolean;
      user?: boolean | UserDefaultArgs<ExtArgs>;
    },
    ExtArgs["result"]["loginHistory"]
  >;

  export type LoginHistorySelectScalar = {
    id?: boolean;
    user_id?: boolean;
    ip_address?: boolean;
    device?: boolean;
    browser?: boolean;
    location?: boolean;
    login_time?: boolean;
  };

  export type LoginHistoryOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    $Extensions.GetOmit<
      "id" | "user_id" | "ip_address" | "device" | "browser" | "location" | "login_time",
      ExtArgs["result"]["loginHistory"]
    >;
  export type LoginHistoryInclude<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };
  export type LoginHistoryIncludeCreateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };
  export type LoginHistoryIncludeUpdateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };

  export type $LoginHistoryPayload<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    name: "LoginHistory";
    objects: {
      user: Prisma.$UserPayload<ExtArgs>;
    };
    scalars: $Extensions.GetPayloadResult<
      {
        id: string;
        user_id: string;
        ip_address: string | null;
        device: string | null;
        browser: string | null;
        location: string | null;
        login_time: Date;
      },
      ExtArgs["result"]["loginHistory"]
    >;
    composites: {};
  };

  type LoginHistoryGetPayload<S extends boolean | null | undefined | LoginHistoryDefaultArgs> =
    $Result.GetResult<Prisma.$LoginHistoryPayload, S>;

  type LoginHistoryCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<LoginHistoryFindManyArgs, "select" | "include" | "distinct" | "omit"> & {
      select?: LoginHistoryCountAggregateInputType | true;
    };

  export interface LoginHistoryDelegate<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > {
    [K: symbol]: {
      types: Prisma.TypeMap<ExtArgs>["model"]["LoginHistory"];
      meta: { name: "LoginHistory" };
    };
    /**
     * Find zero or one LoginHistory that matches the filter.
     * @param {LoginHistoryFindUniqueArgs} args - Arguments to find a LoginHistory
     * @example
     * // Get one LoginHistory
     * const loginHistory = await prisma.loginHistory.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends LoginHistoryFindUniqueArgs>(
      args: SelectSubset<T, LoginHistoryFindUniqueArgs<ExtArgs>>,
    ): Prisma__LoginHistoryClient<
      $Result.GetResult<
        Prisma.$LoginHistoryPayload<ExtArgs>,
        T,
        "findUnique",
        GlobalOmitOptions
      > | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find one LoginHistory that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {LoginHistoryFindUniqueOrThrowArgs} args - Arguments to find a LoginHistory
     * @example
     * // Get one LoginHistory
     * const loginHistory = await prisma.loginHistory.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends LoginHistoryFindUniqueOrThrowArgs>(
      args: SelectSubset<T, LoginHistoryFindUniqueOrThrowArgs<ExtArgs>>,
    ): Prisma__LoginHistoryClient<
      $Result.GetResult<
        Prisma.$LoginHistoryPayload<ExtArgs>,
        T,
        "findUniqueOrThrow",
        GlobalOmitOptions
      >,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first LoginHistory that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LoginHistoryFindFirstArgs} args - Arguments to find a LoginHistory
     * @example
     * // Get one LoginHistory
     * const loginHistory = await prisma.loginHistory.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends LoginHistoryFindFirstArgs>(
      args?: SelectSubset<T, LoginHistoryFindFirstArgs<ExtArgs>>,
    ): Prisma__LoginHistoryClient<
      $Result.GetResult<
        Prisma.$LoginHistoryPayload<ExtArgs>,
        T,
        "findFirst",
        GlobalOmitOptions
      > | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first LoginHistory that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LoginHistoryFindFirstOrThrowArgs} args - Arguments to find a LoginHistory
     * @example
     * // Get one LoginHistory
     * const loginHistory = await prisma.loginHistory.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends LoginHistoryFindFirstOrThrowArgs>(
      args?: SelectSubset<T, LoginHistoryFindFirstOrThrowArgs<ExtArgs>>,
    ): Prisma__LoginHistoryClient<
      $Result.GetResult<
        Prisma.$LoginHistoryPayload<ExtArgs>,
        T,
        "findFirstOrThrow",
        GlobalOmitOptions
      >,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find zero or more LoginHistories that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LoginHistoryFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all LoginHistories
     * const loginHistories = await prisma.loginHistory.findMany()
     *
     * // Get first 10 LoginHistories
     * const loginHistories = await prisma.loginHistory.findMany({ take: 10 })
     *
     * // Only select the `id`
     * const loginHistoryWithIdOnly = await prisma.loginHistory.findMany({ select: { id: true } })
     *
     */
    findMany<T extends LoginHistoryFindManyArgs>(
      args?: SelectSubset<T, LoginHistoryFindManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<Prisma.$LoginHistoryPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>
    >;

    /**
     * Create a LoginHistory.
     * @param {LoginHistoryCreateArgs} args - Arguments to create a LoginHistory.
     * @example
     * // Create one LoginHistory
     * const LoginHistory = await prisma.loginHistory.create({
     *   data: {
     *     // ... data to create a LoginHistory
     *   }
     * })
     *
     */
    create<T extends LoginHistoryCreateArgs>(
      args: SelectSubset<T, LoginHistoryCreateArgs<ExtArgs>>,
    ): Prisma__LoginHistoryClient<
      $Result.GetResult<Prisma.$LoginHistoryPayload<ExtArgs>, T, "create", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Create many LoginHistories.
     * @param {LoginHistoryCreateManyArgs} args - Arguments to create many LoginHistories.
     * @example
     * // Create many LoginHistories
     * const loginHistory = await prisma.loginHistory.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     */
    createMany<T extends LoginHistoryCreateManyArgs>(
      args?: SelectSubset<T, LoginHistoryCreateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Create many LoginHistories and returns the data saved in the database.
     * @param {LoginHistoryCreateManyAndReturnArgs} args - Arguments to create many LoginHistories.
     * @example
     * // Create many LoginHistories
     * const loginHistory = await prisma.loginHistory.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Create many LoginHistories and only return the `id`
     * const loginHistoryWithIdOnly = await prisma.loginHistory.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    createManyAndReturn<T extends LoginHistoryCreateManyAndReturnArgs>(
      args?: SelectSubset<T, LoginHistoryCreateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<
        Prisma.$LoginHistoryPayload<ExtArgs>,
        T,
        "createManyAndReturn",
        GlobalOmitOptions
      >
    >;

    /**
     * Delete a LoginHistory.
     * @param {LoginHistoryDeleteArgs} args - Arguments to delete one LoginHistory.
     * @example
     * // Delete one LoginHistory
     * const LoginHistory = await prisma.loginHistory.delete({
     *   where: {
     *     // ... filter to delete one LoginHistory
     *   }
     * })
     *
     */
    delete<T extends LoginHistoryDeleteArgs>(
      args: SelectSubset<T, LoginHistoryDeleteArgs<ExtArgs>>,
    ): Prisma__LoginHistoryClient<
      $Result.GetResult<Prisma.$LoginHistoryPayload<ExtArgs>, T, "delete", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Update one LoginHistory.
     * @param {LoginHistoryUpdateArgs} args - Arguments to update one LoginHistory.
     * @example
     * // Update one LoginHistory
     * const loginHistory = await prisma.loginHistory.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    update<T extends LoginHistoryUpdateArgs>(
      args: SelectSubset<T, LoginHistoryUpdateArgs<ExtArgs>>,
    ): Prisma__LoginHistoryClient<
      $Result.GetResult<Prisma.$LoginHistoryPayload<ExtArgs>, T, "update", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Delete zero or more LoginHistories.
     * @param {LoginHistoryDeleteManyArgs} args - Arguments to filter LoginHistories to delete.
     * @example
     * // Delete a few LoginHistories
     * const { count } = await prisma.loginHistory.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     *
     */
    deleteMany<T extends LoginHistoryDeleteManyArgs>(
      args?: SelectSubset<T, LoginHistoryDeleteManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more LoginHistories.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LoginHistoryUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many LoginHistories
     * const loginHistory = await prisma.loginHistory.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    updateMany<T extends LoginHistoryUpdateManyArgs>(
      args: SelectSubset<T, LoginHistoryUpdateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more LoginHistories and returns the data updated in the database.
     * @param {LoginHistoryUpdateManyAndReturnArgs} args - Arguments to update many LoginHistories.
     * @example
     * // Update many LoginHistories
     * const loginHistory = await prisma.loginHistory.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Update zero or more LoginHistories and only return the `id`
     * const loginHistoryWithIdOnly = await prisma.loginHistory.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    updateManyAndReturn<T extends LoginHistoryUpdateManyAndReturnArgs>(
      args: SelectSubset<T, LoginHistoryUpdateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<
        Prisma.$LoginHistoryPayload<ExtArgs>,
        T,
        "updateManyAndReturn",
        GlobalOmitOptions
      >
    >;

    /**
     * Create or update one LoginHistory.
     * @param {LoginHistoryUpsertArgs} args - Arguments to update or create a LoginHistory.
     * @example
     * // Update or create a LoginHistory
     * const loginHistory = await prisma.loginHistory.upsert({
     *   create: {
     *     // ... data to create a LoginHistory
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the LoginHistory we want to update
     *   }
     * })
     */
    upsert<T extends LoginHistoryUpsertArgs>(
      args: SelectSubset<T, LoginHistoryUpsertArgs<ExtArgs>>,
    ): Prisma__LoginHistoryClient<
      $Result.GetResult<Prisma.$LoginHistoryPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Count the number of LoginHistories.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LoginHistoryCountArgs} args - Arguments to filter LoginHistories to count.
     * @example
     * // Count the number of LoginHistories
     * const count = await prisma.loginHistory.count({
     *   where: {
     *     // ... the filter for the LoginHistories we want to count
     *   }
     * })
     **/
    count<T extends LoginHistoryCountArgs>(
      args?: Subset<T, LoginHistoryCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<"select", any>
        ? T["select"] extends true
          ? number
          : GetScalarType<T["select"], LoginHistoryCountAggregateOutputType>
        : number
    >;

    /**
     * Allows you to perform aggregations operations on a LoginHistory.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LoginHistoryAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
     **/
    aggregate<T extends LoginHistoryAggregateArgs>(
      args: Subset<T, LoginHistoryAggregateArgs>,
    ): Prisma.PrismaPromise<GetLoginHistoryAggregateType<T>>;

    /**
     * Group by LoginHistory.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LoginHistoryGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     *
     **/
    groupBy<
      T extends LoginHistoryGroupByArgs,
      HasSelectOrTake extends Or<Extends<"skip", Keys<T>>, Extends<"take", Keys<T>>>,
      OrderByArg extends (True extends HasSelectOrTake
        ? { orderBy: LoginHistoryGroupByArgs["orderBy"] }
        : { orderBy?: LoginHistoryGroupByArgs["orderBy"] }),
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T["orderBy"]>>>,
      ByFields extends MaybeTupleToUnion<T["by"]>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T["having"]>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends (T["by"] extends never[] ? True : False),
      InputErrors extends (ByEmpty extends True
        ? `Error: "by" must not be empty.`
        : HavingValid extends False
          ? {
              [P in HavingFields]: P extends ByFields
                ? never
                : P extends string
                  ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
                  : [Error, "Field ", P, ` in "having" needs to be provided in "by"`];
            }[HavingFields]
          : "take" extends Keys<T>
            ? "orderBy" extends Keys<T>
              ? ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]
              : 'Error: If you provide "take", you also need to provide "orderBy"'
            : "skip" extends Keys<T>
              ? "orderBy" extends Keys<T>
                ? ByValid extends True
                  ? {}
                  : {
                      [P in OrderFields]: P extends ByFields
                        ? never
                        : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                    }[OrderFields]
                : 'Error: If you provide "skip", you also need to provide "orderBy"'
              : ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]),
    >(
      args: SubsetIntersection<T, LoginHistoryGroupByArgs, OrderByArg> & InputErrors,
    ): {} extends InputErrors
      ? GetLoginHistoryGroupByPayload<T>
      : Prisma.PrismaPromise<InputErrors>;
    /**
     * Fields of the LoginHistory model
     */
    readonly fields: LoginHistoryFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for LoginHistory.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__LoginHistoryClient<
    T,
    Null = never,
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    user<T extends UserDefaultArgs<ExtArgs> = {}>(
      args?: Subset<T, UserDefaultArgs<ExtArgs>>,
    ): Prisma__UserClient<
      | $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>
      | Null,
      Null,
      ExtArgs,
      GlobalOmitOptions
    >;
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(
      onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null,
      onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null,
    ): $Utils.JsPromise<TResult1 | TResult2>;
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(
      onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null,
    ): $Utils.JsPromise<T | TResult>;
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>;
  }

  /**
   * Fields of the LoginHistory model
   */
  interface LoginHistoryFieldRefs {
    readonly id: FieldRef<"LoginHistory", "String">;
    readonly user_id: FieldRef<"LoginHistory", "String">;
    readonly ip_address: FieldRef<"LoginHistory", "String">;
    readonly device: FieldRef<"LoginHistory", "String">;
    readonly browser: FieldRef<"LoginHistory", "String">;
    readonly location: FieldRef<"LoginHistory", "String">;
    readonly login_time: FieldRef<"LoginHistory", "DateTime">;
  }

  // Custom InputTypes
  /**
   * LoginHistory findUnique
   */
  export type LoginHistoryFindUniqueArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the LoginHistory
     */
    select?: LoginHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the LoginHistory
     */
    omit?: LoginHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginHistoryInclude<ExtArgs> | null;
    /**
     * Filter, which LoginHistory to fetch.
     */
    where: LoginHistoryWhereUniqueInput;
  };

  /**
   * LoginHistory findUniqueOrThrow
   */
  export type LoginHistoryFindUniqueOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the LoginHistory
     */
    select?: LoginHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the LoginHistory
     */
    omit?: LoginHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginHistoryInclude<ExtArgs> | null;
    /**
     * Filter, which LoginHistory to fetch.
     */
    where: LoginHistoryWhereUniqueInput;
  };

  /**
   * LoginHistory findFirst
   */
  export type LoginHistoryFindFirstArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the LoginHistory
     */
    select?: LoginHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the LoginHistory
     */
    omit?: LoginHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginHistoryInclude<ExtArgs> | null;
    /**
     * Filter, which LoginHistory to fetch.
     */
    where?: LoginHistoryWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of LoginHistories to fetch.
     */
    orderBy?: LoginHistoryOrderByWithRelationInput | LoginHistoryOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for LoginHistories.
     */
    cursor?: LoginHistoryWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` LoginHistories from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` LoginHistories.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of LoginHistories.
     */
    distinct?: LoginHistoryScalarFieldEnum | LoginHistoryScalarFieldEnum[];
  };

  /**
   * LoginHistory findFirstOrThrow
   */
  export type LoginHistoryFindFirstOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the LoginHistory
     */
    select?: LoginHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the LoginHistory
     */
    omit?: LoginHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginHistoryInclude<ExtArgs> | null;
    /**
     * Filter, which LoginHistory to fetch.
     */
    where?: LoginHistoryWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of LoginHistories to fetch.
     */
    orderBy?: LoginHistoryOrderByWithRelationInput | LoginHistoryOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for LoginHistories.
     */
    cursor?: LoginHistoryWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` LoginHistories from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` LoginHistories.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of LoginHistories.
     */
    distinct?: LoginHistoryScalarFieldEnum | LoginHistoryScalarFieldEnum[];
  };

  /**
   * LoginHistory findMany
   */
  export type LoginHistoryFindManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the LoginHistory
     */
    select?: LoginHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the LoginHistory
     */
    omit?: LoginHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginHistoryInclude<ExtArgs> | null;
    /**
     * Filter, which LoginHistories to fetch.
     */
    where?: LoginHistoryWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of LoginHistories to fetch.
     */
    orderBy?: LoginHistoryOrderByWithRelationInput | LoginHistoryOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for listing LoginHistories.
     */
    cursor?: LoginHistoryWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` LoginHistories from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` LoginHistories.
     */
    skip?: number;
    distinct?: LoginHistoryScalarFieldEnum | LoginHistoryScalarFieldEnum[];
  };

  /**
   * LoginHistory create
   */
  export type LoginHistoryCreateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the LoginHistory
     */
    select?: LoginHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the LoginHistory
     */
    omit?: LoginHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginHistoryInclude<ExtArgs> | null;
    /**
     * The data needed to create a LoginHistory.
     */
    data: XOR<LoginHistoryCreateInput, LoginHistoryUncheckedCreateInput>;
  };

  /**
   * LoginHistory createMany
   */
  export type LoginHistoryCreateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to create many LoginHistories.
     */
    data: LoginHistoryCreateManyInput | LoginHistoryCreateManyInput[];
    skipDuplicates?: boolean;
  };

  /**
   * LoginHistory createManyAndReturn
   */
  export type LoginHistoryCreateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the LoginHistory
     */
    select?: LoginHistorySelectCreateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the LoginHistory
     */
    omit?: LoginHistoryOmit<ExtArgs> | null;
    /**
     * The data used to create many LoginHistories.
     */
    data: LoginHistoryCreateManyInput | LoginHistoryCreateManyInput[];
    skipDuplicates?: boolean;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginHistoryIncludeCreateManyAndReturn<ExtArgs> | null;
  };

  /**
   * LoginHistory update
   */
  export type LoginHistoryUpdateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the LoginHistory
     */
    select?: LoginHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the LoginHistory
     */
    omit?: LoginHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginHistoryInclude<ExtArgs> | null;
    /**
     * The data needed to update a LoginHistory.
     */
    data: XOR<LoginHistoryUpdateInput, LoginHistoryUncheckedUpdateInput>;
    /**
     * Choose, which LoginHistory to update.
     */
    where: LoginHistoryWhereUniqueInput;
  };

  /**
   * LoginHistory updateMany
   */
  export type LoginHistoryUpdateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to update LoginHistories.
     */
    data: XOR<LoginHistoryUpdateManyMutationInput, LoginHistoryUncheckedUpdateManyInput>;
    /**
     * Filter which LoginHistories to update
     */
    where?: LoginHistoryWhereInput;
    /**
     * Limit how many LoginHistories to update.
     */
    limit?: number;
  };

  /**
   * LoginHistory updateManyAndReturn
   */
  export type LoginHistoryUpdateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the LoginHistory
     */
    select?: LoginHistorySelectUpdateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the LoginHistory
     */
    omit?: LoginHistoryOmit<ExtArgs> | null;
    /**
     * The data used to update LoginHistories.
     */
    data: XOR<LoginHistoryUpdateManyMutationInput, LoginHistoryUncheckedUpdateManyInput>;
    /**
     * Filter which LoginHistories to update
     */
    where?: LoginHistoryWhereInput;
    /**
     * Limit how many LoginHistories to update.
     */
    limit?: number;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginHistoryIncludeUpdateManyAndReturn<ExtArgs> | null;
  };

  /**
   * LoginHistory upsert
   */
  export type LoginHistoryUpsertArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the LoginHistory
     */
    select?: LoginHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the LoginHistory
     */
    omit?: LoginHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginHistoryInclude<ExtArgs> | null;
    /**
     * The filter to search for the LoginHistory to update in case it exists.
     */
    where: LoginHistoryWhereUniqueInput;
    /**
     * In case the LoginHistory found by the `where` argument doesn't exist, create a new LoginHistory with this data.
     */
    create: XOR<LoginHistoryCreateInput, LoginHistoryUncheckedCreateInput>;
    /**
     * In case the LoginHistory was found with the provided `where` argument, update it with this data.
     */
    update: XOR<LoginHistoryUpdateInput, LoginHistoryUncheckedUpdateInput>;
  };

  /**
   * LoginHistory delete
   */
  export type LoginHistoryDeleteArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the LoginHistory
     */
    select?: LoginHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the LoginHistory
     */
    omit?: LoginHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginHistoryInclude<ExtArgs> | null;
    /**
     * Filter which LoginHistory to delete.
     */
    where: LoginHistoryWhereUniqueInput;
  };

  /**
   * LoginHistory deleteMany
   */
  export type LoginHistoryDeleteManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which LoginHistories to delete
     */
    where?: LoginHistoryWhereInput;
    /**
     * Limit how many LoginHistories to delete.
     */
    limit?: number;
  };

  /**
   * LoginHistory without action
   */
  export type LoginHistoryDefaultArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the LoginHistory
     */
    select?: LoginHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the LoginHistory
     */
    omit?: LoginHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginHistoryInclude<ExtArgs> | null;
  };

  /**
   * Model PasswordReset
   */

  export type AggregatePasswordReset = {
    _count: PasswordResetCountAggregateOutputType | null;
    _min: PasswordResetMinAggregateOutputType | null;
    _max: PasswordResetMaxAggregateOutputType | null;
  };

  export type PasswordResetMinAggregateOutputType = {
    id: string | null;
    email: string | null;
    token: string | null;
    expires: Date | null;
    created_at: Date | null;
  };

  export type PasswordResetMaxAggregateOutputType = {
    id: string | null;
    email: string | null;
    token: string | null;
    expires: Date | null;
    created_at: Date | null;
  };

  export type PasswordResetCountAggregateOutputType = {
    id: number;
    email: number;
    token: number;
    expires: number;
    created_at: number;
    _all: number;
  };

  export type PasswordResetMinAggregateInputType = {
    id?: true;
    email?: true;
    token?: true;
    expires?: true;
    created_at?: true;
  };

  export type PasswordResetMaxAggregateInputType = {
    id?: true;
    email?: true;
    token?: true;
    expires?: true;
    created_at?: true;
  };

  export type PasswordResetCountAggregateInputType = {
    id?: true;
    email?: true;
    token?: true;
    expires?: true;
    created_at?: true;
    _all?: true;
  };

  export type PasswordResetAggregateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which PasswordReset to aggregate.
     */
    where?: PasswordResetWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of PasswordResets to fetch.
     */
    orderBy?: PasswordResetOrderByWithRelationInput | PasswordResetOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the start position
     */
    cursor?: PasswordResetWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` PasswordResets from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` PasswordResets.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Count returned PasswordResets
     **/
    _count?: true | PasswordResetCountAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the minimum value
     **/
    _min?: PasswordResetMinAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the maximum value
     **/
    _max?: PasswordResetMaxAggregateInputType;
  };

  export type GetPasswordResetAggregateType<T extends PasswordResetAggregateArgs> = {
    [P in keyof T & keyof AggregatePasswordReset]: P extends "_count" | "count"
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregatePasswordReset[P]>
      : GetScalarType<T[P], AggregatePasswordReset[P]>;
  };

  export type PasswordResetGroupByArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    where?: PasswordResetWhereInput;
    orderBy?: PasswordResetOrderByWithAggregationInput | PasswordResetOrderByWithAggregationInput[];
    by: PasswordResetScalarFieldEnum[] | PasswordResetScalarFieldEnum;
    having?: PasswordResetScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: PasswordResetCountAggregateInputType | true;
    _min?: PasswordResetMinAggregateInputType;
    _max?: PasswordResetMaxAggregateInputType;
  };

  export type PasswordResetGroupByOutputType = {
    id: string;
    email: string;
    token: string;
    expires: Date;
    created_at: Date;
    _count: PasswordResetCountAggregateOutputType | null;
    _min: PasswordResetMinAggregateOutputType | null;
    _max: PasswordResetMaxAggregateOutputType | null;
  };

  type GetPasswordResetGroupByPayload<T extends PasswordResetGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<PasswordResetGroupByOutputType, T["by"]> & {
        [P in keyof T & keyof PasswordResetGroupByOutputType]: P extends "_count"
          ? T[P] extends boolean
            ? number
            : GetScalarType<T[P], PasswordResetGroupByOutputType[P]>
          : GetScalarType<T[P], PasswordResetGroupByOutputType[P]>;
      }
    >
  >;

  export type PasswordResetSelect<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      email?: boolean;
      token?: boolean;
      expires?: boolean;
      created_at?: boolean;
    },
    ExtArgs["result"]["passwordReset"]
  >;

  export type PasswordResetSelectCreateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      email?: boolean;
      token?: boolean;
      expires?: boolean;
      created_at?: boolean;
    },
    ExtArgs["result"]["passwordReset"]
  >;

  export type PasswordResetSelectUpdateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      email?: boolean;
      token?: boolean;
      expires?: boolean;
      created_at?: boolean;
    },
    ExtArgs["result"]["passwordReset"]
  >;

  export type PasswordResetSelectScalar = {
    id?: boolean;
    email?: boolean;
    token?: boolean;
    expires?: boolean;
    created_at?: boolean;
  };

  export type PasswordResetOmit<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetOmit<
    "id" | "email" | "token" | "expires" | "created_at",
    ExtArgs["result"]["passwordReset"]
  >;

  export type $PasswordResetPayload<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    name: "PasswordReset";
    objects: {};
    scalars: $Extensions.GetPayloadResult<
      {
        id: string;
        email: string;
        token: string;
        expires: Date;
        created_at: Date;
      },
      ExtArgs["result"]["passwordReset"]
    >;
    composites: {};
  };

  type PasswordResetGetPayload<S extends boolean | null | undefined | PasswordResetDefaultArgs> =
    $Result.GetResult<Prisma.$PasswordResetPayload, S>;

  type PasswordResetCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<PasswordResetFindManyArgs, "select" | "include" | "distinct" | "omit"> & {
      select?: PasswordResetCountAggregateInputType | true;
    };

  export interface PasswordResetDelegate<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > {
    [K: symbol]: {
      types: Prisma.TypeMap<ExtArgs>["model"]["PasswordReset"];
      meta: { name: "PasswordReset" };
    };
    /**
     * Find zero or one PasswordReset that matches the filter.
     * @param {PasswordResetFindUniqueArgs} args - Arguments to find a PasswordReset
     * @example
     * // Get one PasswordReset
     * const passwordReset = await prisma.passwordReset.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends PasswordResetFindUniqueArgs>(
      args: SelectSubset<T, PasswordResetFindUniqueArgs<ExtArgs>>,
    ): Prisma__PasswordResetClient<
      $Result.GetResult<
        Prisma.$PasswordResetPayload<ExtArgs>,
        T,
        "findUnique",
        GlobalOmitOptions
      > | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find one PasswordReset that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {PasswordResetFindUniqueOrThrowArgs} args - Arguments to find a PasswordReset
     * @example
     * // Get one PasswordReset
     * const passwordReset = await prisma.passwordReset.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends PasswordResetFindUniqueOrThrowArgs>(
      args: SelectSubset<T, PasswordResetFindUniqueOrThrowArgs<ExtArgs>>,
    ): Prisma__PasswordResetClient<
      $Result.GetResult<
        Prisma.$PasswordResetPayload<ExtArgs>,
        T,
        "findUniqueOrThrow",
        GlobalOmitOptions
      >,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first PasswordReset that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasswordResetFindFirstArgs} args - Arguments to find a PasswordReset
     * @example
     * // Get one PasswordReset
     * const passwordReset = await prisma.passwordReset.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends PasswordResetFindFirstArgs>(
      args?: SelectSubset<T, PasswordResetFindFirstArgs<ExtArgs>>,
    ): Prisma__PasswordResetClient<
      $Result.GetResult<
        Prisma.$PasswordResetPayload<ExtArgs>,
        T,
        "findFirst",
        GlobalOmitOptions
      > | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first PasswordReset that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasswordResetFindFirstOrThrowArgs} args - Arguments to find a PasswordReset
     * @example
     * // Get one PasswordReset
     * const passwordReset = await prisma.passwordReset.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends PasswordResetFindFirstOrThrowArgs>(
      args?: SelectSubset<T, PasswordResetFindFirstOrThrowArgs<ExtArgs>>,
    ): Prisma__PasswordResetClient<
      $Result.GetResult<
        Prisma.$PasswordResetPayload<ExtArgs>,
        T,
        "findFirstOrThrow",
        GlobalOmitOptions
      >,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find zero or more PasswordResets that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasswordResetFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all PasswordResets
     * const passwordResets = await prisma.passwordReset.findMany()
     *
     * // Get first 10 PasswordResets
     * const passwordResets = await prisma.passwordReset.findMany({ take: 10 })
     *
     * // Only select the `id`
     * const passwordResetWithIdOnly = await prisma.passwordReset.findMany({ select: { id: true } })
     *
     */
    findMany<T extends PasswordResetFindManyArgs>(
      args?: SelectSubset<T, PasswordResetFindManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<Prisma.$PasswordResetPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>
    >;

    /**
     * Create a PasswordReset.
     * @param {PasswordResetCreateArgs} args - Arguments to create a PasswordReset.
     * @example
     * // Create one PasswordReset
     * const PasswordReset = await prisma.passwordReset.create({
     *   data: {
     *     // ... data to create a PasswordReset
     *   }
     * })
     *
     */
    create<T extends PasswordResetCreateArgs>(
      args: SelectSubset<T, PasswordResetCreateArgs<ExtArgs>>,
    ): Prisma__PasswordResetClient<
      $Result.GetResult<Prisma.$PasswordResetPayload<ExtArgs>, T, "create", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Create many PasswordResets.
     * @param {PasswordResetCreateManyArgs} args - Arguments to create many PasswordResets.
     * @example
     * // Create many PasswordResets
     * const passwordReset = await prisma.passwordReset.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     */
    createMany<T extends PasswordResetCreateManyArgs>(
      args?: SelectSubset<T, PasswordResetCreateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Create many PasswordResets and returns the data saved in the database.
     * @param {PasswordResetCreateManyAndReturnArgs} args - Arguments to create many PasswordResets.
     * @example
     * // Create many PasswordResets
     * const passwordReset = await prisma.passwordReset.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Create many PasswordResets and only return the `id`
     * const passwordResetWithIdOnly = await prisma.passwordReset.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    createManyAndReturn<T extends PasswordResetCreateManyAndReturnArgs>(
      args?: SelectSubset<T, PasswordResetCreateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<
        Prisma.$PasswordResetPayload<ExtArgs>,
        T,
        "createManyAndReturn",
        GlobalOmitOptions
      >
    >;

    /**
     * Delete a PasswordReset.
     * @param {PasswordResetDeleteArgs} args - Arguments to delete one PasswordReset.
     * @example
     * // Delete one PasswordReset
     * const PasswordReset = await prisma.passwordReset.delete({
     *   where: {
     *     // ... filter to delete one PasswordReset
     *   }
     * })
     *
     */
    delete<T extends PasswordResetDeleteArgs>(
      args: SelectSubset<T, PasswordResetDeleteArgs<ExtArgs>>,
    ): Prisma__PasswordResetClient<
      $Result.GetResult<Prisma.$PasswordResetPayload<ExtArgs>, T, "delete", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Update one PasswordReset.
     * @param {PasswordResetUpdateArgs} args - Arguments to update one PasswordReset.
     * @example
     * // Update one PasswordReset
     * const passwordReset = await prisma.passwordReset.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    update<T extends PasswordResetUpdateArgs>(
      args: SelectSubset<T, PasswordResetUpdateArgs<ExtArgs>>,
    ): Prisma__PasswordResetClient<
      $Result.GetResult<Prisma.$PasswordResetPayload<ExtArgs>, T, "update", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Delete zero or more PasswordResets.
     * @param {PasswordResetDeleteManyArgs} args - Arguments to filter PasswordResets to delete.
     * @example
     * // Delete a few PasswordResets
     * const { count } = await prisma.passwordReset.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     *
     */
    deleteMany<T extends PasswordResetDeleteManyArgs>(
      args?: SelectSubset<T, PasswordResetDeleteManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more PasswordResets.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasswordResetUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many PasswordResets
     * const passwordReset = await prisma.passwordReset.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    updateMany<T extends PasswordResetUpdateManyArgs>(
      args: SelectSubset<T, PasswordResetUpdateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more PasswordResets and returns the data updated in the database.
     * @param {PasswordResetUpdateManyAndReturnArgs} args - Arguments to update many PasswordResets.
     * @example
     * // Update many PasswordResets
     * const passwordReset = await prisma.passwordReset.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Update zero or more PasswordResets and only return the `id`
     * const passwordResetWithIdOnly = await prisma.passwordReset.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    updateManyAndReturn<T extends PasswordResetUpdateManyAndReturnArgs>(
      args: SelectSubset<T, PasswordResetUpdateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<
        Prisma.$PasswordResetPayload<ExtArgs>,
        T,
        "updateManyAndReturn",
        GlobalOmitOptions
      >
    >;

    /**
     * Create or update one PasswordReset.
     * @param {PasswordResetUpsertArgs} args - Arguments to update or create a PasswordReset.
     * @example
     * // Update or create a PasswordReset
     * const passwordReset = await prisma.passwordReset.upsert({
     *   create: {
     *     // ... data to create a PasswordReset
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the PasswordReset we want to update
     *   }
     * })
     */
    upsert<T extends PasswordResetUpsertArgs>(
      args: SelectSubset<T, PasswordResetUpsertArgs<ExtArgs>>,
    ): Prisma__PasswordResetClient<
      $Result.GetResult<Prisma.$PasswordResetPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Count the number of PasswordResets.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasswordResetCountArgs} args - Arguments to filter PasswordResets to count.
     * @example
     * // Count the number of PasswordResets
     * const count = await prisma.passwordReset.count({
     *   where: {
     *     // ... the filter for the PasswordResets we want to count
     *   }
     * })
     **/
    count<T extends PasswordResetCountArgs>(
      args?: Subset<T, PasswordResetCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<"select", any>
        ? T["select"] extends true
          ? number
          : GetScalarType<T["select"], PasswordResetCountAggregateOutputType>
        : number
    >;

    /**
     * Allows you to perform aggregations operations on a PasswordReset.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasswordResetAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
     **/
    aggregate<T extends PasswordResetAggregateArgs>(
      args: Subset<T, PasswordResetAggregateArgs>,
    ): Prisma.PrismaPromise<GetPasswordResetAggregateType<T>>;

    /**
     * Group by PasswordReset.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasswordResetGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     *
     **/
    groupBy<
      T extends PasswordResetGroupByArgs,
      HasSelectOrTake extends Or<Extends<"skip", Keys<T>>, Extends<"take", Keys<T>>>,
      OrderByArg extends (True extends HasSelectOrTake
        ? { orderBy: PasswordResetGroupByArgs["orderBy"] }
        : { orderBy?: PasswordResetGroupByArgs["orderBy"] }),
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T["orderBy"]>>>,
      ByFields extends MaybeTupleToUnion<T["by"]>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T["having"]>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends (T["by"] extends never[] ? True : False),
      InputErrors extends (ByEmpty extends True
        ? `Error: "by" must not be empty.`
        : HavingValid extends False
          ? {
              [P in HavingFields]: P extends ByFields
                ? never
                : P extends string
                  ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
                  : [Error, "Field ", P, ` in "having" needs to be provided in "by"`];
            }[HavingFields]
          : "take" extends Keys<T>
            ? "orderBy" extends Keys<T>
              ? ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]
              : 'Error: If you provide "take", you also need to provide "orderBy"'
            : "skip" extends Keys<T>
              ? "orderBy" extends Keys<T>
                ? ByValid extends True
                  ? {}
                  : {
                      [P in OrderFields]: P extends ByFields
                        ? never
                        : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                    }[OrderFields]
                : 'Error: If you provide "skip", you also need to provide "orderBy"'
              : ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]),
    >(
      args: SubsetIntersection<T, PasswordResetGroupByArgs, OrderByArg> & InputErrors,
    ): {} extends InputErrors
      ? GetPasswordResetGroupByPayload<T>
      : Prisma.PrismaPromise<InputErrors>;
    /**
     * Fields of the PasswordReset model
     */
    readonly fields: PasswordResetFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for PasswordReset.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__PasswordResetClient<
    T,
    Null = never,
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(
      onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null,
      onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null,
    ): $Utils.JsPromise<TResult1 | TResult2>;
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(
      onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null,
    ): $Utils.JsPromise<T | TResult>;
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>;
  }

  /**
   * Fields of the PasswordReset model
   */
  interface PasswordResetFieldRefs {
    readonly id: FieldRef<"PasswordReset", "String">;
    readonly email: FieldRef<"PasswordReset", "String">;
    readonly token: FieldRef<"PasswordReset", "String">;
    readonly expires: FieldRef<"PasswordReset", "DateTime">;
    readonly created_at: FieldRef<"PasswordReset", "DateTime">;
  }

  // Custom InputTypes
  /**
   * PasswordReset findUnique
   */
  export type PasswordResetFindUniqueArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the PasswordReset
     */
    select?: PasswordResetSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the PasswordReset
     */
    omit?: PasswordResetOmit<ExtArgs> | null;
    /**
     * Filter, which PasswordReset to fetch.
     */
    where: PasswordResetWhereUniqueInput;
  };

  /**
   * PasswordReset findUniqueOrThrow
   */
  export type PasswordResetFindUniqueOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the PasswordReset
     */
    select?: PasswordResetSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the PasswordReset
     */
    omit?: PasswordResetOmit<ExtArgs> | null;
    /**
     * Filter, which PasswordReset to fetch.
     */
    where: PasswordResetWhereUniqueInput;
  };

  /**
   * PasswordReset findFirst
   */
  export type PasswordResetFindFirstArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the PasswordReset
     */
    select?: PasswordResetSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the PasswordReset
     */
    omit?: PasswordResetOmit<ExtArgs> | null;
    /**
     * Filter, which PasswordReset to fetch.
     */
    where?: PasswordResetWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of PasswordResets to fetch.
     */
    orderBy?: PasswordResetOrderByWithRelationInput | PasswordResetOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for PasswordResets.
     */
    cursor?: PasswordResetWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` PasswordResets from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` PasswordResets.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of PasswordResets.
     */
    distinct?: PasswordResetScalarFieldEnum | PasswordResetScalarFieldEnum[];
  };

  /**
   * PasswordReset findFirstOrThrow
   */
  export type PasswordResetFindFirstOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the PasswordReset
     */
    select?: PasswordResetSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the PasswordReset
     */
    omit?: PasswordResetOmit<ExtArgs> | null;
    /**
     * Filter, which PasswordReset to fetch.
     */
    where?: PasswordResetWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of PasswordResets to fetch.
     */
    orderBy?: PasswordResetOrderByWithRelationInput | PasswordResetOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for PasswordResets.
     */
    cursor?: PasswordResetWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` PasswordResets from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` PasswordResets.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of PasswordResets.
     */
    distinct?: PasswordResetScalarFieldEnum | PasswordResetScalarFieldEnum[];
  };

  /**
   * PasswordReset findMany
   */
  export type PasswordResetFindManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the PasswordReset
     */
    select?: PasswordResetSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the PasswordReset
     */
    omit?: PasswordResetOmit<ExtArgs> | null;
    /**
     * Filter, which PasswordResets to fetch.
     */
    where?: PasswordResetWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of PasswordResets to fetch.
     */
    orderBy?: PasswordResetOrderByWithRelationInput | PasswordResetOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for listing PasswordResets.
     */
    cursor?: PasswordResetWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` PasswordResets from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` PasswordResets.
     */
    skip?: number;
    distinct?: PasswordResetScalarFieldEnum | PasswordResetScalarFieldEnum[];
  };

  /**
   * PasswordReset create
   */
  export type PasswordResetCreateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the PasswordReset
     */
    select?: PasswordResetSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the PasswordReset
     */
    omit?: PasswordResetOmit<ExtArgs> | null;
    /**
     * The data needed to create a PasswordReset.
     */
    data: XOR<PasswordResetCreateInput, PasswordResetUncheckedCreateInput>;
  };

  /**
   * PasswordReset createMany
   */
  export type PasswordResetCreateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to create many PasswordResets.
     */
    data: PasswordResetCreateManyInput | PasswordResetCreateManyInput[];
    skipDuplicates?: boolean;
  };

  /**
   * PasswordReset createManyAndReturn
   */
  export type PasswordResetCreateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the PasswordReset
     */
    select?: PasswordResetSelectCreateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the PasswordReset
     */
    omit?: PasswordResetOmit<ExtArgs> | null;
    /**
     * The data used to create many PasswordResets.
     */
    data: PasswordResetCreateManyInput | PasswordResetCreateManyInput[];
    skipDuplicates?: boolean;
  };

  /**
   * PasswordReset update
   */
  export type PasswordResetUpdateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the PasswordReset
     */
    select?: PasswordResetSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the PasswordReset
     */
    omit?: PasswordResetOmit<ExtArgs> | null;
    /**
     * The data needed to update a PasswordReset.
     */
    data: XOR<PasswordResetUpdateInput, PasswordResetUncheckedUpdateInput>;
    /**
     * Choose, which PasswordReset to update.
     */
    where: PasswordResetWhereUniqueInput;
  };

  /**
   * PasswordReset updateMany
   */
  export type PasswordResetUpdateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to update PasswordResets.
     */
    data: XOR<PasswordResetUpdateManyMutationInput, PasswordResetUncheckedUpdateManyInput>;
    /**
     * Filter which PasswordResets to update
     */
    where?: PasswordResetWhereInput;
    /**
     * Limit how many PasswordResets to update.
     */
    limit?: number;
  };

  /**
   * PasswordReset updateManyAndReturn
   */
  export type PasswordResetUpdateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the PasswordReset
     */
    select?: PasswordResetSelectUpdateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the PasswordReset
     */
    omit?: PasswordResetOmit<ExtArgs> | null;
    /**
     * The data used to update PasswordResets.
     */
    data: XOR<PasswordResetUpdateManyMutationInput, PasswordResetUncheckedUpdateManyInput>;
    /**
     * Filter which PasswordResets to update
     */
    where?: PasswordResetWhereInput;
    /**
     * Limit how many PasswordResets to update.
     */
    limit?: number;
  };

  /**
   * PasswordReset upsert
   */
  export type PasswordResetUpsertArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the PasswordReset
     */
    select?: PasswordResetSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the PasswordReset
     */
    omit?: PasswordResetOmit<ExtArgs> | null;
    /**
     * The filter to search for the PasswordReset to update in case it exists.
     */
    where: PasswordResetWhereUniqueInput;
    /**
     * In case the PasswordReset found by the `where` argument doesn't exist, create a new PasswordReset with this data.
     */
    create: XOR<PasswordResetCreateInput, PasswordResetUncheckedCreateInput>;
    /**
     * In case the PasswordReset was found with the provided `where` argument, update it with this data.
     */
    update: XOR<PasswordResetUpdateInput, PasswordResetUncheckedUpdateInput>;
  };

  /**
   * PasswordReset delete
   */
  export type PasswordResetDeleteArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the PasswordReset
     */
    select?: PasswordResetSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the PasswordReset
     */
    omit?: PasswordResetOmit<ExtArgs> | null;
    /**
     * Filter which PasswordReset to delete.
     */
    where: PasswordResetWhereUniqueInput;
  };

  /**
   * PasswordReset deleteMany
   */
  export type PasswordResetDeleteManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which PasswordResets to delete
     */
    where?: PasswordResetWhereInput;
    /**
     * Limit how many PasswordResets to delete.
     */
    limit?: number;
  };

  /**
   * PasswordReset without action
   */
  export type PasswordResetDefaultArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the PasswordReset
     */
    select?: PasswordResetSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the PasswordReset
     */
    omit?: PasswordResetOmit<ExtArgs> | null;
  };

  /**
   * Model Journey
   */

  export type AggregateJourney = {
    _count: JourneyCountAggregateOutputType | null;
    _avg: JourneyAvgAggregateOutputType | null;
    _sum: JourneySumAggregateOutputType | null;
    _min: JourneyMinAggregateOutputType | null;
    _max: JourneyMaxAggregateOutputType | null;
  };

  export type JourneyAvgAggregateOutputType = {
    duration: number | null;
    distance: number | null;
  };

  export type JourneySumAggregateOutputType = {
    duration: number | null;
    distance: number | null;
  };

  export type JourneyMinAggregateOutputType = {
    id: string | null;
    user_id: string | null;
    from_name: string | null;
    to_name: string | null;
    duration: number | null;
    distance: number | null;
    risk_level: string | null;
    status: string | null;
    created_at: Date | null;
  };

  export type JourneyMaxAggregateOutputType = {
    id: string | null;
    user_id: string | null;
    from_name: string | null;
    to_name: string | null;
    duration: number | null;
    distance: number | null;
    risk_level: string | null;
    status: string | null;
    created_at: Date | null;
  };

  export type JourneyCountAggregateOutputType = {
    id: number;
    user_id: number;
    from_name: number;
    to_name: number;
    duration: number;
    distance: number;
    risk_level: number;
    status: number;
    created_at: number;
    _all: number;
  };

  export type JourneyAvgAggregateInputType = {
    duration?: true;
    distance?: true;
  };

  export type JourneySumAggregateInputType = {
    duration?: true;
    distance?: true;
  };

  export type JourneyMinAggregateInputType = {
    id?: true;
    user_id?: true;
    from_name?: true;
    to_name?: true;
    duration?: true;
    distance?: true;
    risk_level?: true;
    status?: true;
    created_at?: true;
  };

  export type JourneyMaxAggregateInputType = {
    id?: true;
    user_id?: true;
    from_name?: true;
    to_name?: true;
    duration?: true;
    distance?: true;
    risk_level?: true;
    status?: true;
    created_at?: true;
  };

  export type JourneyCountAggregateInputType = {
    id?: true;
    user_id?: true;
    from_name?: true;
    to_name?: true;
    duration?: true;
    distance?: true;
    risk_level?: true;
    status?: true;
    created_at?: true;
    _all?: true;
  };

  export type JourneyAggregateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which Journey to aggregate.
     */
    where?: JourneyWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Journeys to fetch.
     */
    orderBy?: JourneyOrderByWithRelationInput | JourneyOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the start position
     */
    cursor?: JourneyWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Journeys from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Journeys.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Count returned Journeys
     **/
    _count?: true | JourneyCountAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to average
     **/
    _avg?: JourneyAvgAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to sum
     **/
    _sum?: JourneySumAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the minimum value
     **/
    _min?: JourneyMinAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the maximum value
     **/
    _max?: JourneyMaxAggregateInputType;
  };

  export type GetJourneyAggregateType<T extends JourneyAggregateArgs> = {
    [P in keyof T & keyof AggregateJourney]: P extends "_count" | "count"
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateJourney[P]>
      : GetScalarType<T[P], AggregateJourney[P]>;
  };

  export type JourneyGroupByArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    where?: JourneyWhereInput;
    orderBy?: JourneyOrderByWithAggregationInput | JourneyOrderByWithAggregationInput[];
    by: JourneyScalarFieldEnum[] | JourneyScalarFieldEnum;
    having?: JourneyScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: JourneyCountAggregateInputType | true;
    _avg?: JourneyAvgAggregateInputType;
    _sum?: JourneySumAggregateInputType;
    _min?: JourneyMinAggregateInputType;
    _max?: JourneyMaxAggregateInputType;
  };

  export type JourneyGroupByOutputType = {
    id: string;
    user_id: string;
    from_name: string;
    to_name: string;
    duration: number;
    distance: number;
    risk_level: string;
    status: string;
    created_at: Date;
    _count: JourneyCountAggregateOutputType | null;
    _avg: JourneyAvgAggregateOutputType | null;
    _sum: JourneySumAggregateOutputType | null;
    _min: JourneyMinAggregateOutputType | null;
    _max: JourneyMaxAggregateOutputType | null;
  };

  type GetJourneyGroupByPayload<T extends JourneyGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<JourneyGroupByOutputType, T["by"]> & {
        [P in keyof T & keyof JourneyGroupByOutputType]: P extends "_count"
          ? T[P] extends boolean
            ? number
            : GetScalarType<T[P], JourneyGroupByOutputType[P]>
          : GetScalarType<T[P], JourneyGroupByOutputType[P]>;
      }
    >
  >;

  export type JourneySelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    $Extensions.GetSelect<
      {
        id?: boolean;
        user_id?: boolean;
        from_name?: boolean;
        to_name?: boolean;
        duration?: boolean;
        distance?: boolean;
        risk_level?: boolean;
        status?: boolean;
        created_at?: boolean;
        user?: boolean | UserDefaultArgs<ExtArgs>;
      },
      ExtArgs["result"]["journey"]
    >;

  export type JourneySelectCreateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      from_name?: boolean;
      to_name?: boolean;
      duration?: boolean;
      distance?: boolean;
      risk_level?: boolean;
      status?: boolean;
      created_at?: boolean;
      user?: boolean | UserDefaultArgs<ExtArgs>;
    },
    ExtArgs["result"]["journey"]
  >;

  export type JourneySelectUpdateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      from_name?: boolean;
      to_name?: boolean;
      duration?: boolean;
      distance?: boolean;
      risk_level?: boolean;
      status?: boolean;
      created_at?: boolean;
      user?: boolean | UserDefaultArgs<ExtArgs>;
    },
    ExtArgs["result"]["journey"]
  >;

  export type JourneySelectScalar = {
    id?: boolean;
    user_id?: boolean;
    from_name?: boolean;
    to_name?: boolean;
    duration?: boolean;
    distance?: boolean;
    risk_level?: boolean;
    status?: boolean;
    created_at?: boolean;
  };

  export type JourneyOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    $Extensions.GetOmit<
      | "id"
      | "user_id"
      | "from_name"
      | "to_name"
      | "duration"
      | "distance"
      | "risk_level"
      | "status"
      | "created_at",
      ExtArgs["result"]["journey"]
    >;
  export type JourneyInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };
  export type JourneyIncludeCreateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };
  export type JourneyIncludeUpdateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };

  export type $JourneyPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    {
      name: "Journey";
      objects: {
        user: Prisma.$UserPayload<ExtArgs>;
      };
      scalars: $Extensions.GetPayloadResult<
        {
          id: string;
          user_id: string;
          from_name: string;
          to_name: string;
          duration: number;
          distance: number;
          risk_level: string;
          status: string;
          created_at: Date;
        },
        ExtArgs["result"]["journey"]
      >;
      composites: {};
    };

  type JourneyGetPayload<S extends boolean | null | undefined | JourneyDefaultArgs> =
    $Result.GetResult<Prisma.$JourneyPayload, S>;

  type JourneyCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = Omit<
    JourneyFindManyArgs,
    "select" | "include" | "distinct" | "omit"
  > & {
    select?: JourneyCountAggregateInputType | true;
  };

  export interface JourneyDelegate<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>["model"]["Journey"]; meta: { name: "Journey" } };
    /**
     * Find zero or one Journey that matches the filter.
     * @param {JourneyFindUniqueArgs} args - Arguments to find a Journey
     * @example
     * // Get one Journey
     * const journey = await prisma.journey.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends JourneyFindUniqueArgs>(
      args: SelectSubset<T, JourneyFindUniqueArgs<ExtArgs>>,
    ): Prisma__JourneyClient<
      $Result.GetResult<Prisma.$JourneyPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find one Journey that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {JourneyFindUniqueOrThrowArgs} args - Arguments to find a Journey
     * @example
     * // Get one Journey
     * const journey = await prisma.journey.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends JourneyFindUniqueOrThrowArgs>(
      args: SelectSubset<T, JourneyFindUniqueOrThrowArgs<ExtArgs>>,
    ): Prisma__JourneyClient<
      $Result.GetResult<Prisma.$JourneyPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first Journey that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {JourneyFindFirstArgs} args - Arguments to find a Journey
     * @example
     * // Get one Journey
     * const journey = await prisma.journey.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends JourneyFindFirstArgs>(
      args?: SelectSubset<T, JourneyFindFirstArgs<ExtArgs>>,
    ): Prisma__JourneyClient<
      $Result.GetResult<Prisma.$JourneyPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first Journey that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {JourneyFindFirstOrThrowArgs} args - Arguments to find a Journey
     * @example
     * // Get one Journey
     * const journey = await prisma.journey.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends JourneyFindFirstOrThrowArgs>(
      args?: SelectSubset<T, JourneyFindFirstOrThrowArgs<ExtArgs>>,
    ): Prisma__JourneyClient<
      $Result.GetResult<Prisma.$JourneyPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find zero or more Journeys that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {JourneyFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Journeys
     * const journeys = await prisma.journey.findMany()
     *
     * // Get first 10 Journeys
     * const journeys = await prisma.journey.findMany({ take: 10 })
     *
     * // Only select the `id`
     * const journeyWithIdOnly = await prisma.journey.findMany({ select: { id: true } })
     *
     */
    findMany<T extends JourneyFindManyArgs>(
      args?: SelectSubset<T, JourneyFindManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<Prisma.$JourneyPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>
    >;

    /**
     * Create a Journey.
     * @param {JourneyCreateArgs} args - Arguments to create a Journey.
     * @example
     * // Create one Journey
     * const Journey = await prisma.journey.create({
     *   data: {
     *     // ... data to create a Journey
     *   }
     * })
     *
     */
    create<T extends JourneyCreateArgs>(
      args: SelectSubset<T, JourneyCreateArgs<ExtArgs>>,
    ): Prisma__JourneyClient<
      $Result.GetResult<Prisma.$JourneyPayload<ExtArgs>, T, "create", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Create many Journeys.
     * @param {JourneyCreateManyArgs} args - Arguments to create many Journeys.
     * @example
     * // Create many Journeys
     * const journey = await prisma.journey.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     */
    createMany<T extends JourneyCreateManyArgs>(
      args?: SelectSubset<T, JourneyCreateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Create many Journeys and returns the data saved in the database.
     * @param {JourneyCreateManyAndReturnArgs} args - Arguments to create many Journeys.
     * @example
     * // Create many Journeys
     * const journey = await prisma.journey.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Create many Journeys and only return the `id`
     * const journeyWithIdOnly = await prisma.journey.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    createManyAndReturn<T extends JourneyCreateManyAndReturnArgs>(
      args?: SelectSubset<T, JourneyCreateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<
        Prisma.$JourneyPayload<ExtArgs>,
        T,
        "createManyAndReturn",
        GlobalOmitOptions
      >
    >;

    /**
     * Delete a Journey.
     * @param {JourneyDeleteArgs} args - Arguments to delete one Journey.
     * @example
     * // Delete one Journey
     * const Journey = await prisma.journey.delete({
     *   where: {
     *     // ... filter to delete one Journey
     *   }
     * })
     *
     */
    delete<T extends JourneyDeleteArgs>(
      args: SelectSubset<T, JourneyDeleteArgs<ExtArgs>>,
    ): Prisma__JourneyClient<
      $Result.GetResult<Prisma.$JourneyPayload<ExtArgs>, T, "delete", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Update one Journey.
     * @param {JourneyUpdateArgs} args - Arguments to update one Journey.
     * @example
     * // Update one Journey
     * const journey = await prisma.journey.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    update<T extends JourneyUpdateArgs>(
      args: SelectSubset<T, JourneyUpdateArgs<ExtArgs>>,
    ): Prisma__JourneyClient<
      $Result.GetResult<Prisma.$JourneyPayload<ExtArgs>, T, "update", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Delete zero or more Journeys.
     * @param {JourneyDeleteManyArgs} args - Arguments to filter Journeys to delete.
     * @example
     * // Delete a few Journeys
     * const { count } = await prisma.journey.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     *
     */
    deleteMany<T extends JourneyDeleteManyArgs>(
      args?: SelectSubset<T, JourneyDeleteManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more Journeys.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {JourneyUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Journeys
     * const journey = await prisma.journey.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    updateMany<T extends JourneyUpdateManyArgs>(
      args: SelectSubset<T, JourneyUpdateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more Journeys and returns the data updated in the database.
     * @param {JourneyUpdateManyAndReturnArgs} args - Arguments to update many Journeys.
     * @example
     * // Update many Journeys
     * const journey = await prisma.journey.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Update zero or more Journeys and only return the `id`
     * const journeyWithIdOnly = await prisma.journey.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    updateManyAndReturn<T extends JourneyUpdateManyAndReturnArgs>(
      args: SelectSubset<T, JourneyUpdateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<
        Prisma.$JourneyPayload<ExtArgs>,
        T,
        "updateManyAndReturn",
        GlobalOmitOptions
      >
    >;

    /**
     * Create or update one Journey.
     * @param {JourneyUpsertArgs} args - Arguments to update or create a Journey.
     * @example
     * // Update or create a Journey
     * const journey = await prisma.journey.upsert({
     *   create: {
     *     // ... data to create a Journey
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Journey we want to update
     *   }
     * })
     */
    upsert<T extends JourneyUpsertArgs>(
      args: SelectSubset<T, JourneyUpsertArgs<ExtArgs>>,
    ): Prisma__JourneyClient<
      $Result.GetResult<Prisma.$JourneyPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Count the number of Journeys.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {JourneyCountArgs} args - Arguments to filter Journeys to count.
     * @example
     * // Count the number of Journeys
     * const count = await prisma.journey.count({
     *   where: {
     *     // ... the filter for the Journeys we want to count
     *   }
     * })
     **/
    count<T extends JourneyCountArgs>(
      args?: Subset<T, JourneyCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<"select", any>
        ? T["select"] extends true
          ? number
          : GetScalarType<T["select"], JourneyCountAggregateOutputType>
        : number
    >;

    /**
     * Allows you to perform aggregations operations on a Journey.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {JourneyAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
     **/
    aggregate<T extends JourneyAggregateArgs>(
      args: Subset<T, JourneyAggregateArgs>,
    ): Prisma.PrismaPromise<GetJourneyAggregateType<T>>;

    /**
     * Group by Journey.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {JourneyGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     *
     **/
    groupBy<
      T extends JourneyGroupByArgs,
      HasSelectOrTake extends Or<Extends<"skip", Keys<T>>, Extends<"take", Keys<T>>>,
      OrderByArg extends (True extends HasSelectOrTake
        ? { orderBy: JourneyGroupByArgs["orderBy"] }
        : { orderBy?: JourneyGroupByArgs["orderBy"] }),
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T["orderBy"]>>>,
      ByFields extends MaybeTupleToUnion<T["by"]>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T["having"]>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends (T["by"] extends never[] ? True : False),
      InputErrors extends (ByEmpty extends True
        ? `Error: "by" must not be empty.`
        : HavingValid extends False
          ? {
              [P in HavingFields]: P extends ByFields
                ? never
                : P extends string
                  ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
                  : [Error, "Field ", P, ` in "having" needs to be provided in "by"`];
            }[HavingFields]
          : "take" extends Keys<T>
            ? "orderBy" extends Keys<T>
              ? ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]
              : 'Error: If you provide "take", you also need to provide "orderBy"'
            : "skip" extends Keys<T>
              ? "orderBy" extends Keys<T>
                ? ByValid extends True
                  ? {}
                  : {
                      [P in OrderFields]: P extends ByFields
                        ? never
                        : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                    }[OrderFields]
                : 'Error: If you provide "skip", you also need to provide "orderBy"'
              : ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]),
    >(
      args: SubsetIntersection<T, JourneyGroupByArgs, OrderByArg> & InputErrors,
    ): {} extends InputErrors ? GetJourneyGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    /**
     * Fields of the Journey model
     */
    readonly fields: JourneyFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Journey.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__JourneyClient<
    T,
    Null = never,
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    user<T extends UserDefaultArgs<ExtArgs> = {}>(
      args?: Subset<T, UserDefaultArgs<ExtArgs>>,
    ): Prisma__UserClient<
      | $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>
      | Null,
      Null,
      ExtArgs,
      GlobalOmitOptions
    >;
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(
      onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null,
      onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null,
    ): $Utils.JsPromise<TResult1 | TResult2>;
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(
      onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null,
    ): $Utils.JsPromise<T | TResult>;
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>;
  }

  /**
   * Fields of the Journey model
   */
  interface JourneyFieldRefs {
    readonly id: FieldRef<"Journey", "String">;
    readonly user_id: FieldRef<"Journey", "String">;
    readonly from_name: FieldRef<"Journey", "String">;
    readonly to_name: FieldRef<"Journey", "String">;
    readonly duration: FieldRef<"Journey", "Int">;
    readonly distance: FieldRef<"Journey", "Float">;
    readonly risk_level: FieldRef<"Journey", "String">;
    readonly status: FieldRef<"Journey", "String">;
    readonly created_at: FieldRef<"Journey", "DateTime">;
  }

  // Custom InputTypes
  /**
   * Journey findUnique
   */
  export type JourneyFindUniqueArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Journey
     */
    select?: JourneySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Journey
     */
    omit?: JourneyOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: JourneyInclude<ExtArgs> | null;
    /**
     * Filter, which Journey to fetch.
     */
    where: JourneyWhereUniqueInput;
  };

  /**
   * Journey findUniqueOrThrow
   */
  export type JourneyFindUniqueOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Journey
     */
    select?: JourneySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Journey
     */
    omit?: JourneyOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: JourneyInclude<ExtArgs> | null;
    /**
     * Filter, which Journey to fetch.
     */
    where: JourneyWhereUniqueInput;
  };

  /**
   * Journey findFirst
   */
  export type JourneyFindFirstArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Journey
     */
    select?: JourneySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Journey
     */
    omit?: JourneyOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: JourneyInclude<ExtArgs> | null;
    /**
     * Filter, which Journey to fetch.
     */
    where?: JourneyWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Journeys to fetch.
     */
    orderBy?: JourneyOrderByWithRelationInput | JourneyOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for Journeys.
     */
    cursor?: JourneyWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Journeys from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Journeys.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of Journeys.
     */
    distinct?: JourneyScalarFieldEnum | JourneyScalarFieldEnum[];
  };

  /**
   * Journey findFirstOrThrow
   */
  export type JourneyFindFirstOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Journey
     */
    select?: JourneySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Journey
     */
    omit?: JourneyOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: JourneyInclude<ExtArgs> | null;
    /**
     * Filter, which Journey to fetch.
     */
    where?: JourneyWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Journeys to fetch.
     */
    orderBy?: JourneyOrderByWithRelationInput | JourneyOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for Journeys.
     */
    cursor?: JourneyWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Journeys from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Journeys.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of Journeys.
     */
    distinct?: JourneyScalarFieldEnum | JourneyScalarFieldEnum[];
  };

  /**
   * Journey findMany
   */
  export type JourneyFindManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Journey
     */
    select?: JourneySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Journey
     */
    omit?: JourneyOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: JourneyInclude<ExtArgs> | null;
    /**
     * Filter, which Journeys to fetch.
     */
    where?: JourneyWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Journeys to fetch.
     */
    orderBy?: JourneyOrderByWithRelationInput | JourneyOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for listing Journeys.
     */
    cursor?: JourneyWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Journeys from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Journeys.
     */
    skip?: number;
    distinct?: JourneyScalarFieldEnum | JourneyScalarFieldEnum[];
  };

  /**
   * Journey create
   */
  export type JourneyCreateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Journey
     */
    select?: JourneySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Journey
     */
    omit?: JourneyOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: JourneyInclude<ExtArgs> | null;
    /**
     * The data needed to create a Journey.
     */
    data: XOR<JourneyCreateInput, JourneyUncheckedCreateInput>;
  };

  /**
   * Journey createMany
   */
  export type JourneyCreateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to create many Journeys.
     */
    data: JourneyCreateManyInput | JourneyCreateManyInput[];
    skipDuplicates?: boolean;
  };

  /**
   * Journey createManyAndReturn
   */
  export type JourneyCreateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Journey
     */
    select?: JourneySelectCreateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the Journey
     */
    omit?: JourneyOmit<ExtArgs> | null;
    /**
     * The data used to create many Journeys.
     */
    data: JourneyCreateManyInput | JourneyCreateManyInput[];
    skipDuplicates?: boolean;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: JourneyIncludeCreateManyAndReturn<ExtArgs> | null;
  };

  /**
   * Journey update
   */
  export type JourneyUpdateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Journey
     */
    select?: JourneySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Journey
     */
    omit?: JourneyOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: JourneyInclude<ExtArgs> | null;
    /**
     * The data needed to update a Journey.
     */
    data: XOR<JourneyUpdateInput, JourneyUncheckedUpdateInput>;
    /**
     * Choose, which Journey to update.
     */
    where: JourneyWhereUniqueInput;
  };

  /**
   * Journey updateMany
   */
  export type JourneyUpdateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to update Journeys.
     */
    data: XOR<JourneyUpdateManyMutationInput, JourneyUncheckedUpdateManyInput>;
    /**
     * Filter which Journeys to update
     */
    where?: JourneyWhereInput;
    /**
     * Limit how many Journeys to update.
     */
    limit?: number;
  };

  /**
   * Journey updateManyAndReturn
   */
  export type JourneyUpdateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Journey
     */
    select?: JourneySelectUpdateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the Journey
     */
    omit?: JourneyOmit<ExtArgs> | null;
    /**
     * The data used to update Journeys.
     */
    data: XOR<JourneyUpdateManyMutationInput, JourneyUncheckedUpdateManyInput>;
    /**
     * Filter which Journeys to update
     */
    where?: JourneyWhereInput;
    /**
     * Limit how many Journeys to update.
     */
    limit?: number;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: JourneyIncludeUpdateManyAndReturn<ExtArgs> | null;
  };

  /**
   * Journey upsert
   */
  export type JourneyUpsertArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Journey
     */
    select?: JourneySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Journey
     */
    omit?: JourneyOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: JourneyInclude<ExtArgs> | null;
    /**
     * The filter to search for the Journey to update in case it exists.
     */
    where: JourneyWhereUniqueInput;
    /**
     * In case the Journey found by the `where` argument doesn't exist, create a new Journey with this data.
     */
    create: XOR<JourneyCreateInput, JourneyUncheckedCreateInput>;
    /**
     * In case the Journey was found with the provided `where` argument, update it with this data.
     */
    update: XOR<JourneyUpdateInput, JourneyUncheckedUpdateInput>;
  };

  /**
   * Journey delete
   */
  export type JourneyDeleteArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Journey
     */
    select?: JourneySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Journey
     */
    omit?: JourneyOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: JourneyInclude<ExtArgs> | null;
    /**
     * Filter which Journey to delete.
     */
    where: JourneyWhereUniqueInput;
  };

  /**
   * Journey deleteMany
   */
  export type JourneyDeleteManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which Journeys to delete
     */
    where?: JourneyWhereInput;
    /**
     * Limit how many Journeys to delete.
     */
    limit?: number;
  };

  /**
   * Journey without action
   */
  export type JourneyDefaultArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Journey
     */
    select?: JourneySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Journey
     */
    omit?: JourneyOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: JourneyInclude<ExtArgs> | null;
  };

  /**
   * Model Report
   */

  export type AggregateReport = {
    _count: ReportCountAggregateOutputType | null;
    _min: ReportMinAggregateOutputType | null;
    _max: ReportMaxAggregateOutputType | null;
  };

  export type ReportMinAggregateOutputType = {
    id: string | null;
    user_id: string | null;
    title: string | null;
    location: string | null;
    time_ago: string | null;
    distance_away: string | null;
    risk_level: string | null;
    created_at: Date | null;
  };

  export type ReportMaxAggregateOutputType = {
    id: string | null;
    user_id: string | null;
    title: string | null;
    location: string | null;
    time_ago: string | null;
    distance_away: string | null;
    risk_level: string | null;
    created_at: Date | null;
  };

  export type ReportCountAggregateOutputType = {
    id: number;
    user_id: number;
    title: number;
    location: number;
    time_ago: number;
    distance_away: number;
    risk_level: number;
    created_at: number;
    _all: number;
  };

  export type ReportMinAggregateInputType = {
    id?: true;
    user_id?: true;
    title?: true;
    location?: true;
    time_ago?: true;
    distance_away?: true;
    risk_level?: true;
    created_at?: true;
  };

  export type ReportMaxAggregateInputType = {
    id?: true;
    user_id?: true;
    title?: true;
    location?: true;
    time_ago?: true;
    distance_away?: true;
    risk_level?: true;
    created_at?: true;
  };

  export type ReportCountAggregateInputType = {
    id?: true;
    user_id?: true;
    title?: true;
    location?: true;
    time_ago?: true;
    distance_away?: true;
    risk_level?: true;
    created_at?: true;
    _all?: true;
  };

  export type ReportAggregateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which Report to aggregate.
     */
    where?: ReportWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Reports to fetch.
     */
    orderBy?: ReportOrderByWithRelationInput | ReportOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the start position
     */
    cursor?: ReportWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Reports from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Reports.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Count returned Reports
     **/
    _count?: true | ReportCountAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the minimum value
     **/
    _min?: ReportMinAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the maximum value
     **/
    _max?: ReportMaxAggregateInputType;
  };

  export type GetReportAggregateType<T extends ReportAggregateArgs> = {
    [P in keyof T & keyof AggregateReport]: P extends "_count" | "count"
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateReport[P]>
      : GetScalarType<T[P], AggregateReport[P]>;
  };

  export type ReportGroupByArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    where?: ReportWhereInput;
    orderBy?: ReportOrderByWithAggregationInput | ReportOrderByWithAggregationInput[];
    by: ReportScalarFieldEnum[] | ReportScalarFieldEnum;
    having?: ReportScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ReportCountAggregateInputType | true;
    _min?: ReportMinAggregateInputType;
    _max?: ReportMaxAggregateInputType;
  };

  export type ReportGroupByOutputType = {
    id: string;
    user_id: string;
    title: string;
    location: string;
    time_ago: string;
    distance_away: string;
    risk_level: string;
    created_at: Date;
    _count: ReportCountAggregateOutputType | null;
    _min: ReportMinAggregateOutputType | null;
    _max: ReportMaxAggregateOutputType | null;
  };

  type GetReportGroupByPayload<T extends ReportGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ReportGroupByOutputType, T["by"]> & {
        [P in keyof T & keyof ReportGroupByOutputType]: P extends "_count"
          ? T[P] extends boolean
            ? number
            : GetScalarType<T[P], ReportGroupByOutputType[P]>
          : GetScalarType<T[P], ReportGroupByOutputType[P]>;
      }
    >
  >;

  export type ReportSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    $Extensions.GetSelect<
      {
        id?: boolean;
        user_id?: boolean;
        title?: boolean;
        location?: boolean;
        time_ago?: boolean;
        distance_away?: boolean;
        risk_level?: boolean;
        created_at?: boolean;
        user?: boolean | UserDefaultArgs<ExtArgs>;
      },
      ExtArgs["result"]["report"]
    >;

  export type ReportSelectCreateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      title?: boolean;
      location?: boolean;
      time_ago?: boolean;
      distance_away?: boolean;
      risk_level?: boolean;
      created_at?: boolean;
      user?: boolean | UserDefaultArgs<ExtArgs>;
    },
    ExtArgs["result"]["report"]
  >;

  export type ReportSelectUpdateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      title?: boolean;
      location?: boolean;
      time_ago?: boolean;
      distance_away?: boolean;
      risk_level?: boolean;
      created_at?: boolean;
      user?: boolean | UserDefaultArgs<ExtArgs>;
    },
    ExtArgs["result"]["report"]
  >;

  export type ReportSelectScalar = {
    id?: boolean;
    user_id?: boolean;
    title?: boolean;
    location?: boolean;
    time_ago?: boolean;
    distance_away?: boolean;
    risk_level?: boolean;
    created_at?: boolean;
  };

  export type ReportOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    $Extensions.GetOmit<
      | "id"
      | "user_id"
      | "title"
      | "location"
      | "time_ago"
      | "distance_away"
      | "risk_level"
      | "created_at",
      ExtArgs["result"]["report"]
    >;
  export type ReportInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };
  export type ReportIncludeCreateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };
  export type ReportIncludeUpdateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };

  export type $ReportPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Report";
    objects: {
      user: Prisma.$UserPayload<ExtArgs>;
    };
    scalars: $Extensions.GetPayloadResult<
      {
        id: string;
        user_id: string;
        title: string;
        location: string;
        time_ago: string;
        distance_away: string;
        risk_level: string;
        created_at: Date;
      },
      ExtArgs["result"]["report"]
    >;
    composites: {};
  };

  type ReportGetPayload<S extends boolean | null | undefined | ReportDefaultArgs> =
    $Result.GetResult<Prisma.$ReportPayload, S>;

  type ReportCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = Omit<
    ReportFindManyArgs,
    "select" | "include" | "distinct" | "omit"
  > & {
    select?: ReportCountAggregateInputType | true;
  };

  export interface ReportDelegate<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>["model"]["Report"]; meta: { name: "Report" } };
    /**
     * Find zero or one Report that matches the filter.
     * @param {ReportFindUniqueArgs} args - Arguments to find a Report
     * @example
     * // Get one Report
     * const report = await prisma.report.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ReportFindUniqueArgs>(
      args: SelectSubset<T, ReportFindUniqueArgs<ExtArgs>>,
    ): Prisma__ReportClient<
      $Result.GetResult<Prisma.$ReportPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find one Report that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ReportFindUniqueOrThrowArgs} args - Arguments to find a Report
     * @example
     * // Get one Report
     * const report = await prisma.report.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ReportFindUniqueOrThrowArgs>(
      args: SelectSubset<T, ReportFindUniqueOrThrowArgs<ExtArgs>>,
    ): Prisma__ReportClient<
      $Result.GetResult<Prisma.$ReportPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first Report that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReportFindFirstArgs} args - Arguments to find a Report
     * @example
     * // Get one Report
     * const report = await prisma.report.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ReportFindFirstArgs>(
      args?: SelectSubset<T, ReportFindFirstArgs<ExtArgs>>,
    ): Prisma__ReportClient<
      $Result.GetResult<Prisma.$ReportPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first Report that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReportFindFirstOrThrowArgs} args - Arguments to find a Report
     * @example
     * // Get one Report
     * const report = await prisma.report.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ReportFindFirstOrThrowArgs>(
      args?: SelectSubset<T, ReportFindFirstOrThrowArgs<ExtArgs>>,
    ): Prisma__ReportClient<
      $Result.GetResult<Prisma.$ReportPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find zero or more Reports that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReportFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Reports
     * const reports = await prisma.report.findMany()
     *
     * // Get first 10 Reports
     * const reports = await prisma.report.findMany({ take: 10 })
     *
     * // Only select the `id`
     * const reportWithIdOnly = await prisma.report.findMany({ select: { id: true } })
     *
     */
    findMany<T extends ReportFindManyArgs>(
      args?: SelectSubset<T, ReportFindManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<Prisma.$ReportPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>
    >;

    /**
     * Create a Report.
     * @param {ReportCreateArgs} args - Arguments to create a Report.
     * @example
     * // Create one Report
     * const Report = await prisma.report.create({
     *   data: {
     *     // ... data to create a Report
     *   }
     * })
     *
     */
    create<T extends ReportCreateArgs>(
      args: SelectSubset<T, ReportCreateArgs<ExtArgs>>,
    ): Prisma__ReportClient<
      $Result.GetResult<Prisma.$ReportPayload<ExtArgs>, T, "create", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Create many Reports.
     * @param {ReportCreateManyArgs} args - Arguments to create many Reports.
     * @example
     * // Create many Reports
     * const report = await prisma.report.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     */
    createMany<T extends ReportCreateManyArgs>(
      args?: SelectSubset<T, ReportCreateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Create many Reports and returns the data saved in the database.
     * @param {ReportCreateManyAndReturnArgs} args - Arguments to create many Reports.
     * @example
     * // Create many Reports
     * const report = await prisma.report.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Create many Reports and only return the `id`
     * const reportWithIdOnly = await prisma.report.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    createManyAndReturn<T extends ReportCreateManyAndReturnArgs>(
      args?: SelectSubset<T, ReportCreateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<Prisma.$ReportPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>
    >;

    /**
     * Delete a Report.
     * @param {ReportDeleteArgs} args - Arguments to delete one Report.
     * @example
     * // Delete one Report
     * const Report = await prisma.report.delete({
     *   where: {
     *     // ... filter to delete one Report
     *   }
     * })
     *
     */
    delete<T extends ReportDeleteArgs>(
      args: SelectSubset<T, ReportDeleteArgs<ExtArgs>>,
    ): Prisma__ReportClient<
      $Result.GetResult<Prisma.$ReportPayload<ExtArgs>, T, "delete", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Update one Report.
     * @param {ReportUpdateArgs} args - Arguments to update one Report.
     * @example
     * // Update one Report
     * const report = await prisma.report.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    update<T extends ReportUpdateArgs>(
      args: SelectSubset<T, ReportUpdateArgs<ExtArgs>>,
    ): Prisma__ReportClient<
      $Result.GetResult<Prisma.$ReportPayload<ExtArgs>, T, "update", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Delete zero or more Reports.
     * @param {ReportDeleteManyArgs} args - Arguments to filter Reports to delete.
     * @example
     * // Delete a few Reports
     * const { count } = await prisma.report.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     *
     */
    deleteMany<T extends ReportDeleteManyArgs>(
      args?: SelectSubset<T, ReportDeleteManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more Reports.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReportUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Reports
     * const report = await prisma.report.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    updateMany<T extends ReportUpdateManyArgs>(
      args: SelectSubset<T, ReportUpdateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more Reports and returns the data updated in the database.
     * @param {ReportUpdateManyAndReturnArgs} args - Arguments to update many Reports.
     * @example
     * // Update many Reports
     * const report = await prisma.report.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Update zero or more Reports and only return the `id`
     * const reportWithIdOnly = await prisma.report.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    updateManyAndReturn<T extends ReportUpdateManyAndReturnArgs>(
      args: SelectSubset<T, ReportUpdateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<Prisma.$ReportPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>
    >;

    /**
     * Create or update one Report.
     * @param {ReportUpsertArgs} args - Arguments to update or create a Report.
     * @example
     * // Update or create a Report
     * const report = await prisma.report.upsert({
     *   create: {
     *     // ... data to create a Report
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Report we want to update
     *   }
     * })
     */
    upsert<T extends ReportUpsertArgs>(
      args: SelectSubset<T, ReportUpsertArgs<ExtArgs>>,
    ): Prisma__ReportClient<
      $Result.GetResult<Prisma.$ReportPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Count the number of Reports.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReportCountArgs} args - Arguments to filter Reports to count.
     * @example
     * // Count the number of Reports
     * const count = await prisma.report.count({
     *   where: {
     *     // ... the filter for the Reports we want to count
     *   }
     * })
     **/
    count<T extends ReportCountArgs>(
      args?: Subset<T, ReportCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<"select", any>
        ? T["select"] extends true
          ? number
          : GetScalarType<T["select"], ReportCountAggregateOutputType>
        : number
    >;

    /**
     * Allows you to perform aggregations operations on a Report.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReportAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
     **/
    aggregate<T extends ReportAggregateArgs>(
      args: Subset<T, ReportAggregateArgs>,
    ): Prisma.PrismaPromise<GetReportAggregateType<T>>;

    /**
     * Group by Report.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReportGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     *
     **/
    groupBy<
      T extends ReportGroupByArgs,
      HasSelectOrTake extends Or<Extends<"skip", Keys<T>>, Extends<"take", Keys<T>>>,
      OrderByArg extends (True extends HasSelectOrTake
        ? { orderBy: ReportGroupByArgs["orderBy"] }
        : { orderBy?: ReportGroupByArgs["orderBy"] }),
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T["orderBy"]>>>,
      ByFields extends MaybeTupleToUnion<T["by"]>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T["having"]>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends (T["by"] extends never[] ? True : False),
      InputErrors extends (ByEmpty extends True
        ? `Error: "by" must not be empty.`
        : HavingValid extends False
          ? {
              [P in HavingFields]: P extends ByFields
                ? never
                : P extends string
                  ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
                  : [Error, "Field ", P, ` in "having" needs to be provided in "by"`];
            }[HavingFields]
          : "take" extends Keys<T>
            ? "orderBy" extends Keys<T>
              ? ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]
              : 'Error: If you provide "take", you also need to provide "orderBy"'
            : "skip" extends Keys<T>
              ? "orderBy" extends Keys<T>
                ? ByValid extends True
                  ? {}
                  : {
                      [P in OrderFields]: P extends ByFields
                        ? never
                        : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                    }[OrderFields]
                : 'Error: If you provide "skip", you also need to provide "orderBy"'
              : ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]),
    >(
      args: SubsetIntersection<T, ReportGroupByArgs, OrderByArg> & InputErrors,
    ): {} extends InputErrors ? GetReportGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    /**
     * Fields of the Report model
     */
    readonly fields: ReportFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Report.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ReportClient<
    T,
    Null = never,
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    user<T extends UserDefaultArgs<ExtArgs> = {}>(
      args?: Subset<T, UserDefaultArgs<ExtArgs>>,
    ): Prisma__UserClient<
      | $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>
      | Null,
      Null,
      ExtArgs,
      GlobalOmitOptions
    >;
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(
      onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null,
      onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null,
    ): $Utils.JsPromise<TResult1 | TResult2>;
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(
      onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null,
    ): $Utils.JsPromise<T | TResult>;
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>;
  }

  /**
   * Fields of the Report model
   */
  interface ReportFieldRefs {
    readonly id: FieldRef<"Report", "String">;
    readonly user_id: FieldRef<"Report", "String">;
    readonly title: FieldRef<"Report", "String">;
    readonly location: FieldRef<"Report", "String">;
    readonly time_ago: FieldRef<"Report", "String">;
    readonly distance_away: FieldRef<"Report", "String">;
    readonly risk_level: FieldRef<"Report", "String">;
    readonly created_at: FieldRef<"Report", "DateTime">;
  }

  // Custom InputTypes
  /**
   * Report findUnique
   */
  export type ReportFindUniqueArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Report
     */
    select?: ReportSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Report
     */
    omit?: ReportOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ReportInclude<ExtArgs> | null;
    /**
     * Filter, which Report to fetch.
     */
    where: ReportWhereUniqueInput;
  };

  /**
   * Report findUniqueOrThrow
   */
  export type ReportFindUniqueOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Report
     */
    select?: ReportSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Report
     */
    omit?: ReportOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ReportInclude<ExtArgs> | null;
    /**
     * Filter, which Report to fetch.
     */
    where: ReportWhereUniqueInput;
  };

  /**
   * Report findFirst
   */
  export type ReportFindFirstArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Report
     */
    select?: ReportSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Report
     */
    omit?: ReportOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ReportInclude<ExtArgs> | null;
    /**
     * Filter, which Report to fetch.
     */
    where?: ReportWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Reports to fetch.
     */
    orderBy?: ReportOrderByWithRelationInput | ReportOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for Reports.
     */
    cursor?: ReportWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Reports from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Reports.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of Reports.
     */
    distinct?: ReportScalarFieldEnum | ReportScalarFieldEnum[];
  };

  /**
   * Report findFirstOrThrow
   */
  export type ReportFindFirstOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Report
     */
    select?: ReportSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Report
     */
    omit?: ReportOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ReportInclude<ExtArgs> | null;
    /**
     * Filter, which Report to fetch.
     */
    where?: ReportWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Reports to fetch.
     */
    orderBy?: ReportOrderByWithRelationInput | ReportOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for Reports.
     */
    cursor?: ReportWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Reports from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Reports.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of Reports.
     */
    distinct?: ReportScalarFieldEnum | ReportScalarFieldEnum[];
  };

  /**
   * Report findMany
   */
  export type ReportFindManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Report
     */
    select?: ReportSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Report
     */
    omit?: ReportOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ReportInclude<ExtArgs> | null;
    /**
     * Filter, which Reports to fetch.
     */
    where?: ReportWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Reports to fetch.
     */
    orderBy?: ReportOrderByWithRelationInput | ReportOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for listing Reports.
     */
    cursor?: ReportWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Reports from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Reports.
     */
    skip?: number;
    distinct?: ReportScalarFieldEnum | ReportScalarFieldEnum[];
  };

  /**
   * Report create
   */
  export type ReportCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    {
      /**
       * Select specific fields to fetch from the Report
       */
      select?: ReportSelect<ExtArgs> | null;
      /**
       * Omit specific fields from the Report
       */
      omit?: ReportOmit<ExtArgs> | null;
      /**
       * Choose, which related nodes to fetch as well
       */
      include?: ReportInclude<ExtArgs> | null;
      /**
       * The data needed to create a Report.
       */
      data: XOR<ReportCreateInput, ReportUncheckedCreateInput>;
    };

  /**
   * Report createMany
   */
  export type ReportCreateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to create many Reports.
     */
    data: ReportCreateManyInput | ReportCreateManyInput[];
    skipDuplicates?: boolean;
  };

  /**
   * Report createManyAndReturn
   */
  export type ReportCreateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Report
     */
    select?: ReportSelectCreateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the Report
     */
    omit?: ReportOmit<ExtArgs> | null;
    /**
     * The data used to create many Reports.
     */
    data: ReportCreateManyInput | ReportCreateManyInput[];
    skipDuplicates?: boolean;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ReportIncludeCreateManyAndReturn<ExtArgs> | null;
  };

  /**
   * Report update
   */
  export type ReportUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    {
      /**
       * Select specific fields to fetch from the Report
       */
      select?: ReportSelect<ExtArgs> | null;
      /**
       * Omit specific fields from the Report
       */
      omit?: ReportOmit<ExtArgs> | null;
      /**
       * Choose, which related nodes to fetch as well
       */
      include?: ReportInclude<ExtArgs> | null;
      /**
       * The data needed to update a Report.
       */
      data: XOR<ReportUpdateInput, ReportUncheckedUpdateInput>;
      /**
       * Choose, which Report to update.
       */
      where: ReportWhereUniqueInput;
    };

  /**
   * Report updateMany
   */
  export type ReportUpdateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to update Reports.
     */
    data: XOR<ReportUpdateManyMutationInput, ReportUncheckedUpdateManyInput>;
    /**
     * Filter which Reports to update
     */
    where?: ReportWhereInput;
    /**
     * Limit how many Reports to update.
     */
    limit?: number;
  };

  /**
   * Report updateManyAndReturn
   */
  export type ReportUpdateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Report
     */
    select?: ReportSelectUpdateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the Report
     */
    omit?: ReportOmit<ExtArgs> | null;
    /**
     * The data used to update Reports.
     */
    data: XOR<ReportUpdateManyMutationInput, ReportUncheckedUpdateManyInput>;
    /**
     * Filter which Reports to update
     */
    where?: ReportWhereInput;
    /**
     * Limit how many Reports to update.
     */
    limit?: number;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ReportIncludeUpdateManyAndReturn<ExtArgs> | null;
  };

  /**
   * Report upsert
   */
  export type ReportUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    {
      /**
       * Select specific fields to fetch from the Report
       */
      select?: ReportSelect<ExtArgs> | null;
      /**
       * Omit specific fields from the Report
       */
      omit?: ReportOmit<ExtArgs> | null;
      /**
       * Choose, which related nodes to fetch as well
       */
      include?: ReportInclude<ExtArgs> | null;
      /**
       * The filter to search for the Report to update in case it exists.
       */
      where: ReportWhereUniqueInput;
      /**
       * In case the Report found by the `where` argument doesn't exist, create a new Report with this data.
       */
      create: XOR<ReportCreateInput, ReportUncheckedCreateInput>;
      /**
       * In case the Report was found with the provided `where` argument, update it with this data.
       */
      update: XOR<ReportUpdateInput, ReportUncheckedUpdateInput>;
    };

  /**
   * Report delete
   */
  export type ReportDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    {
      /**
       * Select specific fields to fetch from the Report
       */
      select?: ReportSelect<ExtArgs> | null;
      /**
       * Omit specific fields from the Report
       */
      omit?: ReportOmit<ExtArgs> | null;
      /**
       * Choose, which related nodes to fetch as well
       */
      include?: ReportInclude<ExtArgs> | null;
      /**
       * Filter which Report to delete.
       */
      where: ReportWhereUniqueInput;
    };

  /**
   * Report deleteMany
   */
  export type ReportDeleteManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which Reports to delete
     */
    where?: ReportWhereInput;
    /**
     * Limit how many Reports to delete.
     */
    limit?: number;
  };

  /**
   * Report without action
   */
  export type ReportDefaultArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Report
     */
    select?: ReportSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Report
     */
    omit?: ReportOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ReportInclude<ExtArgs> | null;
  };

  /**
   * Model Notification
   */

  export type AggregateNotification = {
    _count: NotificationCountAggregateOutputType | null;
    _min: NotificationMinAggregateOutputType | null;
    _max: NotificationMaxAggregateOutputType | null;
  };

  export type NotificationMinAggregateOutputType = {
    id: string | null;
    user_id: string | null;
    title: string | null;
    message: string | null;
    read: boolean | null;
    created_at: Date | null;
  };

  export type NotificationMaxAggregateOutputType = {
    id: string | null;
    user_id: string | null;
    title: string | null;
    message: string | null;
    read: boolean | null;
    created_at: Date | null;
  };

  export type NotificationCountAggregateOutputType = {
    id: number;
    user_id: number;
    title: number;
    message: number;
    read: number;
    created_at: number;
    _all: number;
  };

  export type NotificationMinAggregateInputType = {
    id?: true;
    user_id?: true;
    title?: true;
    message?: true;
    read?: true;
    created_at?: true;
  };

  export type NotificationMaxAggregateInputType = {
    id?: true;
    user_id?: true;
    title?: true;
    message?: true;
    read?: true;
    created_at?: true;
  };

  export type NotificationCountAggregateInputType = {
    id?: true;
    user_id?: true;
    title?: true;
    message?: true;
    read?: true;
    created_at?: true;
    _all?: true;
  };

  export type NotificationAggregateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which Notification to aggregate.
     */
    where?: NotificationWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Notifications to fetch.
     */
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the start position
     */
    cursor?: NotificationWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Notifications from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Notifications.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Count returned Notifications
     **/
    _count?: true | NotificationCountAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the minimum value
     **/
    _min?: NotificationMinAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the maximum value
     **/
    _max?: NotificationMaxAggregateInputType;
  };

  export type GetNotificationAggregateType<T extends NotificationAggregateArgs> = {
    [P in keyof T & keyof AggregateNotification]: P extends "_count" | "count"
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateNotification[P]>
      : GetScalarType<T[P], AggregateNotification[P]>;
  };

  export type NotificationGroupByArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    where?: NotificationWhereInput;
    orderBy?: NotificationOrderByWithAggregationInput | NotificationOrderByWithAggregationInput[];
    by: NotificationScalarFieldEnum[] | NotificationScalarFieldEnum;
    having?: NotificationScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: NotificationCountAggregateInputType | true;
    _min?: NotificationMinAggregateInputType;
    _max?: NotificationMaxAggregateInputType;
  };

  export type NotificationGroupByOutputType = {
    id: string;
    user_id: string;
    title: string;
    message: string;
    read: boolean;
    created_at: Date;
    _count: NotificationCountAggregateOutputType | null;
    _min: NotificationMinAggregateOutputType | null;
    _max: NotificationMaxAggregateOutputType | null;
  };

  type GetNotificationGroupByPayload<T extends NotificationGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<NotificationGroupByOutputType, T["by"]> & {
        [P in keyof T & keyof NotificationGroupByOutputType]: P extends "_count"
          ? T[P] extends boolean
            ? number
            : GetScalarType<T[P], NotificationGroupByOutputType[P]>
          : GetScalarType<T[P], NotificationGroupByOutputType[P]>;
      }
    >
  >;

  export type NotificationSelect<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      title?: boolean;
      message?: boolean;
      read?: boolean;
      created_at?: boolean;
      user?: boolean | UserDefaultArgs<ExtArgs>;
    },
    ExtArgs["result"]["notification"]
  >;

  export type NotificationSelectCreateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      title?: boolean;
      message?: boolean;
      read?: boolean;
      created_at?: boolean;
      user?: boolean | UserDefaultArgs<ExtArgs>;
    },
    ExtArgs["result"]["notification"]
  >;

  export type NotificationSelectUpdateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      title?: boolean;
      message?: boolean;
      read?: boolean;
      created_at?: boolean;
      user?: boolean | UserDefaultArgs<ExtArgs>;
    },
    ExtArgs["result"]["notification"]
  >;

  export type NotificationSelectScalar = {
    id?: boolean;
    user_id?: boolean;
    title?: boolean;
    message?: boolean;
    read?: boolean;
    created_at?: boolean;
  };

  export type NotificationOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    $Extensions.GetOmit<
      "id" | "user_id" | "title" | "message" | "read" | "created_at",
      ExtArgs["result"]["notification"]
    >;
  export type NotificationInclude<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };
  export type NotificationIncludeCreateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };
  export type NotificationIncludeUpdateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };

  export type $NotificationPayload<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    name: "Notification";
    objects: {
      user: Prisma.$UserPayload<ExtArgs>;
    };
    scalars: $Extensions.GetPayloadResult<
      {
        id: string;
        user_id: string;
        title: string;
        message: string;
        read: boolean;
        created_at: Date;
      },
      ExtArgs["result"]["notification"]
    >;
    composites: {};
  };

  type NotificationGetPayload<S extends boolean | null | undefined | NotificationDefaultArgs> =
    $Result.GetResult<Prisma.$NotificationPayload, S>;

  type NotificationCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<NotificationFindManyArgs, "select" | "include" | "distinct" | "omit"> & {
      select?: NotificationCountAggregateInputType | true;
    };

  export interface NotificationDelegate<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > {
    [K: symbol]: {
      types: Prisma.TypeMap<ExtArgs>["model"]["Notification"];
      meta: { name: "Notification" };
    };
    /**
     * Find zero or one Notification that matches the filter.
     * @param {NotificationFindUniqueArgs} args - Arguments to find a Notification
     * @example
     * // Get one Notification
     * const notification = await prisma.notification.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends NotificationFindUniqueArgs>(
      args: SelectSubset<T, NotificationFindUniqueArgs<ExtArgs>>,
    ): Prisma__NotificationClient<
      $Result.GetResult<
        Prisma.$NotificationPayload<ExtArgs>,
        T,
        "findUnique",
        GlobalOmitOptions
      > | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find one Notification that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {NotificationFindUniqueOrThrowArgs} args - Arguments to find a Notification
     * @example
     * // Get one Notification
     * const notification = await prisma.notification.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends NotificationFindUniqueOrThrowArgs>(
      args: SelectSubset<T, NotificationFindUniqueOrThrowArgs<ExtArgs>>,
    ): Prisma__NotificationClient<
      $Result.GetResult<
        Prisma.$NotificationPayload<ExtArgs>,
        T,
        "findUniqueOrThrow",
        GlobalOmitOptions
      >,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first Notification that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationFindFirstArgs} args - Arguments to find a Notification
     * @example
     * // Get one Notification
     * const notification = await prisma.notification.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends NotificationFindFirstArgs>(
      args?: SelectSubset<T, NotificationFindFirstArgs<ExtArgs>>,
    ): Prisma__NotificationClient<
      $Result.GetResult<
        Prisma.$NotificationPayload<ExtArgs>,
        T,
        "findFirst",
        GlobalOmitOptions
      > | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first Notification that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationFindFirstOrThrowArgs} args - Arguments to find a Notification
     * @example
     * // Get one Notification
     * const notification = await prisma.notification.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends NotificationFindFirstOrThrowArgs>(
      args?: SelectSubset<T, NotificationFindFirstOrThrowArgs<ExtArgs>>,
    ): Prisma__NotificationClient<
      $Result.GetResult<
        Prisma.$NotificationPayload<ExtArgs>,
        T,
        "findFirstOrThrow",
        GlobalOmitOptions
      >,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find zero or more Notifications that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Notifications
     * const notifications = await prisma.notification.findMany()
     *
     * // Get first 10 Notifications
     * const notifications = await prisma.notification.findMany({ take: 10 })
     *
     * // Only select the `id`
     * const notificationWithIdOnly = await prisma.notification.findMany({ select: { id: true } })
     *
     */
    findMany<T extends NotificationFindManyArgs>(
      args?: SelectSubset<T, NotificationFindManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>
    >;

    /**
     * Create a Notification.
     * @param {NotificationCreateArgs} args - Arguments to create a Notification.
     * @example
     * // Create one Notification
     * const Notification = await prisma.notification.create({
     *   data: {
     *     // ... data to create a Notification
     *   }
     * })
     *
     */
    create<T extends NotificationCreateArgs>(
      args: SelectSubset<T, NotificationCreateArgs<ExtArgs>>,
    ): Prisma__NotificationClient<
      $Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "create", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Create many Notifications.
     * @param {NotificationCreateManyArgs} args - Arguments to create many Notifications.
     * @example
     * // Create many Notifications
     * const notification = await prisma.notification.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     */
    createMany<T extends NotificationCreateManyArgs>(
      args?: SelectSubset<T, NotificationCreateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Create many Notifications and returns the data saved in the database.
     * @param {NotificationCreateManyAndReturnArgs} args - Arguments to create many Notifications.
     * @example
     * // Create many Notifications
     * const notification = await prisma.notification.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Create many Notifications and only return the `id`
     * const notificationWithIdOnly = await prisma.notification.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    createManyAndReturn<T extends NotificationCreateManyAndReturnArgs>(
      args?: SelectSubset<T, NotificationCreateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<
        Prisma.$NotificationPayload<ExtArgs>,
        T,
        "createManyAndReturn",
        GlobalOmitOptions
      >
    >;

    /**
     * Delete a Notification.
     * @param {NotificationDeleteArgs} args - Arguments to delete one Notification.
     * @example
     * // Delete one Notification
     * const Notification = await prisma.notification.delete({
     *   where: {
     *     // ... filter to delete one Notification
     *   }
     * })
     *
     */
    delete<T extends NotificationDeleteArgs>(
      args: SelectSubset<T, NotificationDeleteArgs<ExtArgs>>,
    ): Prisma__NotificationClient<
      $Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Update one Notification.
     * @param {NotificationUpdateArgs} args - Arguments to update one Notification.
     * @example
     * // Update one Notification
     * const notification = await prisma.notification.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    update<T extends NotificationUpdateArgs>(
      args: SelectSubset<T, NotificationUpdateArgs<ExtArgs>>,
    ): Prisma__NotificationClient<
      $Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "update", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Delete zero or more Notifications.
     * @param {NotificationDeleteManyArgs} args - Arguments to filter Notifications to delete.
     * @example
     * // Delete a few Notifications
     * const { count } = await prisma.notification.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     *
     */
    deleteMany<T extends NotificationDeleteManyArgs>(
      args?: SelectSubset<T, NotificationDeleteManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more Notifications.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Notifications
     * const notification = await prisma.notification.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    updateMany<T extends NotificationUpdateManyArgs>(
      args: SelectSubset<T, NotificationUpdateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more Notifications and returns the data updated in the database.
     * @param {NotificationUpdateManyAndReturnArgs} args - Arguments to update many Notifications.
     * @example
     * // Update many Notifications
     * const notification = await prisma.notification.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Update zero or more Notifications and only return the `id`
     * const notificationWithIdOnly = await prisma.notification.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    updateManyAndReturn<T extends NotificationUpdateManyAndReturnArgs>(
      args: SelectSubset<T, NotificationUpdateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<
        Prisma.$NotificationPayload<ExtArgs>,
        T,
        "updateManyAndReturn",
        GlobalOmitOptions
      >
    >;

    /**
     * Create or update one Notification.
     * @param {NotificationUpsertArgs} args - Arguments to update or create a Notification.
     * @example
     * // Update or create a Notification
     * const notification = await prisma.notification.upsert({
     *   create: {
     *     // ... data to create a Notification
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Notification we want to update
     *   }
     * })
     */
    upsert<T extends NotificationUpsertArgs>(
      args: SelectSubset<T, NotificationUpsertArgs<ExtArgs>>,
    ): Prisma__NotificationClient<
      $Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Count the number of Notifications.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationCountArgs} args - Arguments to filter Notifications to count.
     * @example
     * // Count the number of Notifications
     * const count = await prisma.notification.count({
     *   where: {
     *     // ... the filter for the Notifications we want to count
     *   }
     * })
     **/
    count<T extends NotificationCountArgs>(
      args?: Subset<T, NotificationCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<"select", any>
        ? T["select"] extends true
          ? number
          : GetScalarType<T["select"], NotificationCountAggregateOutputType>
        : number
    >;

    /**
     * Allows you to perform aggregations operations on a Notification.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
     **/
    aggregate<T extends NotificationAggregateArgs>(
      args: Subset<T, NotificationAggregateArgs>,
    ): Prisma.PrismaPromise<GetNotificationAggregateType<T>>;

    /**
     * Group by Notification.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     *
     **/
    groupBy<
      T extends NotificationGroupByArgs,
      HasSelectOrTake extends Or<Extends<"skip", Keys<T>>, Extends<"take", Keys<T>>>,
      OrderByArg extends (True extends HasSelectOrTake
        ? { orderBy: NotificationGroupByArgs["orderBy"] }
        : { orderBy?: NotificationGroupByArgs["orderBy"] }),
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T["orderBy"]>>>,
      ByFields extends MaybeTupleToUnion<T["by"]>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T["having"]>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends (T["by"] extends never[] ? True : False),
      InputErrors extends (ByEmpty extends True
        ? `Error: "by" must not be empty.`
        : HavingValid extends False
          ? {
              [P in HavingFields]: P extends ByFields
                ? never
                : P extends string
                  ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
                  : [Error, "Field ", P, ` in "having" needs to be provided in "by"`];
            }[HavingFields]
          : "take" extends Keys<T>
            ? "orderBy" extends Keys<T>
              ? ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]
              : 'Error: If you provide "take", you also need to provide "orderBy"'
            : "skip" extends Keys<T>
              ? "orderBy" extends Keys<T>
                ? ByValid extends True
                  ? {}
                  : {
                      [P in OrderFields]: P extends ByFields
                        ? never
                        : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                    }[OrderFields]
                : 'Error: If you provide "skip", you also need to provide "orderBy"'
              : ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]),
    >(
      args: SubsetIntersection<T, NotificationGroupByArgs, OrderByArg> & InputErrors,
    ): {} extends InputErrors
      ? GetNotificationGroupByPayload<T>
      : Prisma.PrismaPromise<InputErrors>;
    /**
     * Fields of the Notification model
     */
    readonly fields: NotificationFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Notification.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__NotificationClient<
    T,
    Null = never,
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    user<T extends UserDefaultArgs<ExtArgs> = {}>(
      args?: Subset<T, UserDefaultArgs<ExtArgs>>,
    ): Prisma__UserClient<
      | $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>
      | Null,
      Null,
      ExtArgs,
      GlobalOmitOptions
    >;
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(
      onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null,
      onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null,
    ): $Utils.JsPromise<TResult1 | TResult2>;
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(
      onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null,
    ): $Utils.JsPromise<T | TResult>;
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>;
  }

  /**
   * Fields of the Notification model
   */
  interface NotificationFieldRefs {
    readonly id: FieldRef<"Notification", "String">;
    readonly user_id: FieldRef<"Notification", "String">;
    readonly title: FieldRef<"Notification", "String">;
    readonly message: FieldRef<"Notification", "String">;
    readonly read: FieldRef<"Notification", "Boolean">;
    readonly created_at: FieldRef<"Notification", "DateTime">;
  }

  // Custom InputTypes
  /**
   * Notification findUnique
   */
  export type NotificationFindUniqueArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null;
    /**
     * Filter, which Notification to fetch.
     */
    where: NotificationWhereUniqueInput;
  };

  /**
   * Notification findUniqueOrThrow
   */
  export type NotificationFindUniqueOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null;
    /**
     * Filter, which Notification to fetch.
     */
    where: NotificationWhereUniqueInput;
  };

  /**
   * Notification findFirst
   */
  export type NotificationFindFirstArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null;
    /**
     * Filter, which Notification to fetch.
     */
    where?: NotificationWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Notifications to fetch.
     */
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for Notifications.
     */
    cursor?: NotificationWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Notifications from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Notifications.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of Notifications.
     */
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[];
  };

  /**
   * Notification findFirstOrThrow
   */
  export type NotificationFindFirstOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null;
    /**
     * Filter, which Notification to fetch.
     */
    where?: NotificationWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Notifications to fetch.
     */
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for Notifications.
     */
    cursor?: NotificationWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Notifications from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Notifications.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of Notifications.
     */
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[];
  };

  /**
   * Notification findMany
   */
  export type NotificationFindManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null;
    /**
     * Filter, which Notifications to fetch.
     */
    where?: NotificationWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of Notifications to fetch.
     */
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for listing Notifications.
     */
    cursor?: NotificationWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` Notifications from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` Notifications.
     */
    skip?: number;
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[];
  };

  /**
   * Notification create
   */
  export type NotificationCreateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null;
    /**
     * The data needed to create a Notification.
     */
    data: XOR<NotificationCreateInput, NotificationUncheckedCreateInput>;
  };

  /**
   * Notification createMany
   */
  export type NotificationCreateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to create many Notifications.
     */
    data: NotificationCreateManyInput | NotificationCreateManyInput[];
    skipDuplicates?: boolean;
  };

  /**
   * Notification createManyAndReturn
   */
  export type NotificationCreateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelectCreateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null;
    /**
     * The data used to create many Notifications.
     */
    data: NotificationCreateManyInput | NotificationCreateManyInput[];
    skipDuplicates?: boolean;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationIncludeCreateManyAndReturn<ExtArgs> | null;
  };

  /**
   * Notification update
   */
  export type NotificationUpdateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null;
    /**
     * The data needed to update a Notification.
     */
    data: XOR<NotificationUpdateInput, NotificationUncheckedUpdateInput>;
    /**
     * Choose, which Notification to update.
     */
    where: NotificationWhereUniqueInput;
  };

  /**
   * Notification updateMany
   */
  export type NotificationUpdateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to update Notifications.
     */
    data: XOR<NotificationUpdateManyMutationInput, NotificationUncheckedUpdateManyInput>;
    /**
     * Filter which Notifications to update
     */
    where?: NotificationWhereInput;
    /**
     * Limit how many Notifications to update.
     */
    limit?: number;
  };

  /**
   * Notification updateManyAndReturn
   */
  export type NotificationUpdateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelectUpdateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null;
    /**
     * The data used to update Notifications.
     */
    data: XOR<NotificationUpdateManyMutationInput, NotificationUncheckedUpdateManyInput>;
    /**
     * Filter which Notifications to update
     */
    where?: NotificationWhereInput;
    /**
     * Limit how many Notifications to update.
     */
    limit?: number;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationIncludeUpdateManyAndReturn<ExtArgs> | null;
  };

  /**
   * Notification upsert
   */
  export type NotificationUpsertArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null;
    /**
     * The filter to search for the Notification to update in case it exists.
     */
    where: NotificationWhereUniqueInput;
    /**
     * In case the Notification found by the `where` argument doesn't exist, create a new Notification with this data.
     */
    create: XOR<NotificationCreateInput, NotificationUncheckedCreateInput>;
    /**
     * In case the Notification was found with the provided `where` argument, update it with this data.
     */
    update: XOR<NotificationUpdateInput, NotificationUncheckedUpdateInput>;
  };

  /**
   * Notification delete
   */
  export type NotificationDeleteArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null;
    /**
     * Filter which Notification to delete.
     */
    where: NotificationWhereUniqueInput;
  };

  /**
   * Notification deleteMany
   */
  export type NotificationDeleteManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which Notifications to delete
     */
    where?: NotificationWhereInput;
    /**
     * Limit how many Notifications to delete.
     */
    limit?: number;
  };

  /**
   * Notification without action
   */
  export type NotificationDefaultArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null;
  };

  /**
   * Model UserPreference
   */

  export type AggregateUserPreference = {
    _count: UserPreferenceCountAggregateOutputType | null;
    _min: UserPreferenceMinAggregateOutputType | null;
    _max: UserPreferenceMaxAggregateOutputType | null;
  };

  export type UserPreferenceMinAggregateOutputType = {
    id: string | null;
    user_id: string | null;
    risk_alerts: boolean | null;
    silent_guardian: boolean | null;
    location_sharing: boolean | null;
  };

  export type UserPreferenceMaxAggregateOutputType = {
    id: string | null;
    user_id: string | null;
    risk_alerts: boolean | null;
    silent_guardian: boolean | null;
    location_sharing: boolean | null;
  };

  export type UserPreferenceCountAggregateOutputType = {
    id: number;
    user_id: number;
    risk_alerts: number;
    silent_guardian: number;
    location_sharing: number;
    _all: number;
  };

  export type UserPreferenceMinAggregateInputType = {
    id?: true;
    user_id?: true;
    risk_alerts?: true;
    silent_guardian?: true;
    location_sharing?: true;
  };

  export type UserPreferenceMaxAggregateInputType = {
    id?: true;
    user_id?: true;
    risk_alerts?: true;
    silent_guardian?: true;
    location_sharing?: true;
  };

  export type UserPreferenceCountAggregateInputType = {
    id?: true;
    user_id?: true;
    risk_alerts?: true;
    silent_guardian?: true;
    location_sharing?: true;
    _all?: true;
  };

  export type UserPreferenceAggregateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which UserPreference to aggregate.
     */
    where?: UserPreferenceWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of UserPreferences to fetch.
     */
    orderBy?: UserPreferenceOrderByWithRelationInput | UserPreferenceOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the start position
     */
    cursor?: UserPreferenceWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` UserPreferences from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` UserPreferences.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Count returned UserPreferences
     **/
    _count?: true | UserPreferenceCountAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the minimum value
     **/
    _min?: UserPreferenceMinAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the maximum value
     **/
    _max?: UserPreferenceMaxAggregateInputType;
  };

  export type GetUserPreferenceAggregateType<T extends UserPreferenceAggregateArgs> = {
    [P in keyof T & keyof AggregateUserPreference]: P extends "_count" | "count"
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateUserPreference[P]>
      : GetScalarType<T[P], AggregateUserPreference[P]>;
  };

  export type UserPreferenceGroupByArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    where?: UserPreferenceWhereInput;
    orderBy?:
      UserPreferenceOrderByWithAggregationInput | UserPreferenceOrderByWithAggregationInput[];
    by: UserPreferenceScalarFieldEnum[] | UserPreferenceScalarFieldEnum;
    having?: UserPreferenceScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: UserPreferenceCountAggregateInputType | true;
    _min?: UserPreferenceMinAggregateInputType;
    _max?: UserPreferenceMaxAggregateInputType;
  };

  export type UserPreferenceGroupByOutputType = {
    id: string;
    user_id: string;
    risk_alerts: boolean;
    silent_guardian: boolean;
    location_sharing: boolean;
    _count: UserPreferenceCountAggregateOutputType | null;
    _min: UserPreferenceMinAggregateOutputType | null;
    _max: UserPreferenceMaxAggregateOutputType | null;
  };

  type GetUserPreferenceGroupByPayload<T extends UserPreferenceGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<UserPreferenceGroupByOutputType, T["by"]> & {
        [P in keyof T & keyof UserPreferenceGroupByOutputType]: P extends "_count"
          ? T[P] extends boolean
            ? number
            : GetScalarType<T[P], UserPreferenceGroupByOutputType[P]>
          : GetScalarType<T[P], UserPreferenceGroupByOutputType[P]>;
      }
    >
  >;

  export type UserPreferenceSelect<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      risk_alerts?: boolean;
      silent_guardian?: boolean;
      location_sharing?: boolean;
      user?: boolean | UserDefaultArgs<ExtArgs>;
    },
    ExtArgs["result"]["userPreference"]
  >;

  export type UserPreferenceSelectCreateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      risk_alerts?: boolean;
      silent_guardian?: boolean;
      location_sharing?: boolean;
      user?: boolean | UserDefaultArgs<ExtArgs>;
    },
    ExtArgs["result"]["userPreference"]
  >;

  export type UserPreferenceSelectUpdateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      risk_alerts?: boolean;
      silent_guardian?: boolean;
      location_sharing?: boolean;
      user?: boolean | UserDefaultArgs<ExtArgs>;
    },
    ExtArgs["result"]["userPreference"]
  >;

  export type UserPreferenceSelectScalar = {
    id?: boolean;
    user_id?: boolean;
    risk_alerts?: boolean;
    silent_guardian?: boolean;
    location_sharing?: boolean;
  };

  export type UserPreferenceOmit<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetOmit<
    "id" | "user_id" | "risk_alerts" | "silent_guardian" | "location_sharing",
    ExtArgs["result"]["userPreference"]
  >;
  export type UserPreferenceInclude<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };
  export type UserPreferenceIncludeCreateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };
  export type UserPreferenceIncludeUpdateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };

  export type $UserPreferencePayload<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    name: "UserPreference";
    objects: {
      user: Prisma.$UserPayload<ExtArgs>;
    };
    scalars: $Extensions.GetPayloadResult<
      {
        id: string;
        user_id: string;
        risk_alerts: boolean;
        silent_guardian: boolean;
        location_sharing: boolean;
      },
      ExtArgs["result"]["userPreference"]
    >;
    composites: {};
  };

  type UserPreferenceGetPayload<S extends boolean | null | undefined | UserPreferenceDefaultArgs> =
    $Result.GetResult<Prisma.$UserPreferencePayload, S>;

  type UserPreferenceCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<UserPreferenceFindManyArgs, "select" | "include" | "distinct" | "omit"> & {
      select?: UserPreferenceCountAggregateInputType | true;
    };

  export interface UserPreferenceDelegate<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > {
    [K: symbol]: {
      types: Prisma.TypeMap<ExtArgs>["model"]["UserPreference"];
      meta: { name: "UserPreference" };
    };
    /**
     * Find zero or one UserPreference that matches the filter.
     * @param {UserPreferenceFindUniqueArgs} args - Arguments to find a UserPreference
     * @example
     * // Get one UserPreference
     * const userPreference = await prisma.userPreference.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends UserPreferenceFindUniqueArgs>(
      args: SelectSubset<T, UserPreferenceFindUniqueArgs<ExtArgs>>,
    ): Prisma__UserPreferenceClient<
      $Result.GetResult<
        Prisma.$UserPreferencePayload<ExtArgs>,
        T,
        "findUnique",
        GlobalOmitOptions
      > | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find one UserPreference that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {UserPreferenceFindUniqueOrThrowArgs} args - Arguments to find a UserPreference
     * @example
     * // Get one UserPreference
     * const userPreference = await prisma.userPreference.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends UserPreferenceFindUniqueOrThrowArgs>(
      args: SelectSubset<T, UserPreferenceFindUniqueOrThrowArgs<ExtArgs>>,
    ): Prisma__UserPreferenceClient<
      $Result.GetResult<
        Prisma.$UserPreferencePayload<ExtArgs>,
        T,
        "findUniqueOrThrow",
        GlobalOmitOptions
      >,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first UserPreference that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserPreferenceFindFirstArgs} args - Arguments to find a UserPreference
     * @example
     * // Get one UserPreference
     * const userPreference = await prisma.userPreference.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends UserPreferenceFindFirstArgs>(
      args?: SelectSubset<T, UserPreferenceFindFirstArgs<ExtArgs>>,
    ): Prisma__UserPreferenceClient<
      $Result.GetResult<
        Prisma.$UserPreferencePayload<ExtArgs>,
        T,
        "findFirst",
        GlobalOmitOptions
      > | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first UserPreference that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserPreferenceFindFirstOrThrowArgs} args - Arguments to find a UserPreference
     * @example
     * // Get one UserPreference
     * const userPreference = await prisma.userPreference.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends UserPreferenceFindFirstOrThrowArgs>(
      args?: SelectSubset<T, UserPreferenceFindFirstOrThrowArgs<ExtArgs>>,
    ): Prisma__UserPreferenceClient<
      $Result.GetResult<
        Prisma.$UserPreferencePayload<ExtArgs>,
        T,
        "findFirstOrThrow",
        GlobalOmitOptions
      >,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find zero or more UserPreferences that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserPreferenceFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all UserPreferences
     * const userPreferences = await prisma.userPreference.findMany()
     *
     * // Get first 10 UserPreferences
     * const userPreferences = await prisma.userPreference.findMany({ take: 10 })
     *
     * // Only select the `id`
     * const userPreferenceWithIdOnly = await prisma.userPreference.findMany({ select: { id: true } })
     *
     */
    findMany<T extends UserPreferenceFindManyArgs>(
      args?: SelectSubset<T, UserPreferenceFindManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>
    >;

    /**
     * Create a UserPreference.
     * @param {UserPreferenceCreateArgs} args - Arguments to create a UserPreference.
     * @example
     * // Create one UserPreference
     * const UserPreference = await prisma.userPreference.create({
     *   data: {
     *     // ... data to create a UserPreference
     *   }
     * })
     *
     */
    create<T extends UserPreferenceCreateArgs>(
      args: SelectSubset<T, UserPreferenceCreateArgs<ExtArgs>>,
    ): Prisma__UserPreferenceClient<
      $Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "create", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Create many UserPreferences.
     * @param {UserPreferenceCreateManyArgs} args - Arguments to create many UserPreferences.
     * @example
     * // Create many UserPreferences
     * const userPreference = await prisma.userPreference.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     */
    createMany<T extends UserPreferenceCreateManyArgs>(
      args?: SelectSubset<T, UserPreferenceCreateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Create many UserPreferences and returns the data saved in the database.
     * @param {UserPreferenceCreateManyAndReturnArgs} args - Arguments to create many UserPreferences.
     * @example
     * // Create many UserPreferences
     * const userPreference = await prisma.userPreference.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Create many UserPreferences and only return the `id`
     * const userPreferenceWithIdOnly = await prisma.userPreference.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    createManyAndReturn<T extends UserPreferenceCreateManyAndReturnArgs>(
      args?: SelectSubset<T, UserPreferenceCreateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<
        Prisma.$UserPreferencePayload<ExtArgs>,
        T,
        "createManyAndReturn",
        GlobalOmitOptions
      >
    >;

    /**
     * Delete a UserPreference.
     * @param {UserPreferenceDeleteArgs} args - Arguments to delete one UserPreference.
     * @example
     * // Delete one UserPreference
     * const UserPreference = await prisma.userPreference.delete({
     *   where: {
     *     // ... filter to delete one UserPreference
     *   }
     * })
     *
     */
    delete<T extends UserPreferenceDeleteArgs>(
      args: SelectSubset<T, UserPreferenceDeleteArgs<ExtArgs>>,
    ): Prisma__UserPreferenceClient<
      $Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "delete", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Update one UserPreference.
     * @param {UserPreferenceUpdateArgs} args - Arguments to update one UserPreference.
     * @example
     * // Update one UserPreference
     * const userPreference = await prisma.userPreference.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    update<T extends UserPreferenceUpdateArgs>(
      args: SelectSubset<T, UserPreferenceUpdateArgs<ExtArgs>>,
    ): Prisma__UserPreferenceClient<
      $Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "update", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Delete zero or more UserPreferences.
     * @param {UserPreferenceDeleteManyArgs} args - Arguments to filter UserPreferences to delete.
     * @example
     * // Delete a few UserPreferences
     * const { count } = await prisma.userPreference.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     *
     */
    deleteMany<T extends UserPreferenceDeleteManyArgs>(
      args?: SelectSubset<T, UserPreferenceDeleteManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more UserPreferences.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserPreferenceUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many UserPreferences
     * const userPreference = await prisma.userPreference.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    updateMany<T extends UserPreferenceUpdateManyArgs>(
      args: SelectSubset<T, UserPreferenceUpdateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more UserPreferences and returns the data updated in the database.
     * @param {UserPreferenceUpdateManyAndReturnArgs} args - Arguments to update many UserPreferences.
     * @example
     * // Update many UserPreferences
     * const userPreference = await prisma.userPreference.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Update zero or more UserPreferences and only return the `id`
     * const userPreferenceWithIdOnly = await prisma.userPreference.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    updateManyAndReturn<T extends UserPreferenceUpdateManyAndReturnArgs>(
      args: SelectSubset<T, UserPreferenceUpdateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<
        Prisma.$UserPreferencePayload<ExtArgs>,
        T,
        "updateManyAndReturn",
        GlobalOmitOptions
      >
    >;

    /**
     * Create or update one UserPreference.
     * @param {UserPreferenceUpsertArgs} args - Arguments to update or create a UserPreference.
     * @example
     * // Update or create a UserPreference
     * const userPreference = await prisma.userPreference.upsert({
     *   create: {
     *     // ... data to create a UserPreference
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the UserPreference we want to update
     *   }
     * })
     */
    upsert<T extends UserPreferenceUpsertArgs>(
      args: SelectSubset<T, UserPreferenceUpsertArgs<ExtArgs>>,
    ): Prisma__UserPreferenceClient<
      $Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Count the number of UserPreferences.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserPreferenceCountArgs} args - Arguments to filter UserPreferences to count.
     * @example
     * // Count the number of UserPreferences
     * const count = await prisma.userPreference.count({
     *   where: {
     *     // ... the filter for the UserPreferences we want to count
     *   }
     * })
     **/
    count<T extends UserPreferenceCountArgs>(
      args?: Subset<T, UserPreferenceCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<"select", any>
        ? T["select"] extends true
          ? number
          : GetScalarType<T["select"], UserPreferenceCountAggregateOutputType>
        : number
    >;

    /**
     * Allows you to perform aggregations operations on a UserPreference.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserPreferenceAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
     **/
    aggregate<T extends UserPreferenceAggregateArgs>(
      args: Subset<T, UserPreferenceAggregateArgs>,
    ): Prisma.PrismaPromise<GetUserPreferenceAggregateType<T>>;

    /**
     * Group by UserPreference.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserPreferenceGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     *
     **/
    groupBy<
      T extends UserPreferenceGroupByArgs,
      HasSelectOrTake extends Or<Extends<"skip", Keys<T>>, Extends<"take", Keys<T>>>,
      OrderByArg extends (True extends HasSelectOrTake
        ? { orderBy: UserPreferenceGroupByArgs["orderBy"] }
        : { orderBy?: UserPreferenceGroupByArgs["orderBy"] }),
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T["orderBy"]>>>,
      ByFields extends MaybeTupleToUnion<T["by"]>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T["having"]>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends (T["by"] extends never[] ? True : False),
      InputErrors extends (ByEmpty extends True
        ? `Error: "by" must not be empty.`
        : HavingValid extends False
          ? {
              [P in HavingFields]: P extends ByFields
                ? never
                : P extends string
                  ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
                  : [Error, "Field ", P, ` in "having" needs to be provided in "by"`];
            }[HavingFields]
          : "take" extends Keys<T>
            ? "orderBy" extends Keys<T>
              ? ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]
              : 'Error: If you provide "take", you also need to provide "orderBy"'
            : "skip" extends Keys<T>
              ? "orderBy" extends Keys<T>
                ? ByValid extends True
                  ? {}
                  : {
                      [P in OrderFields]: P extends ByFields
                        ? never
                        : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                    }[OrderFields]
                : 'Error: If you provide "skip", you also need to provide "orderBy"'
              : ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]),
    >(
      args: SubsetIntersection<T, UserPreferenceGroupByArgs, OrderByArg> & InputErrors,
    ): {} extends InputErrors
      ? GetUserPreferenceGroupByPayload<T>
      : Prisma.PrismaPromise<InputErrors>;
    /**
     * Fields of the UserPreference model
     */
    readonly fields: UserPreferenceFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for UserPreference.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__UserPreferenceClient<
    T,
    Null = never,
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    user<T extends UserDefaultArgs<ExtArgs> = {}>(
      args?: Subset<T, UserDefaultArgs<ExtArgs>>,
    ): Prisma__UserClient<
      | $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>
      | Null,
      Null,
      ExtArgs,
      GlobalOmitOptions
    >;
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(
      onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null,
      onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null,
    ): $Utils.JsPromise<TResult1 | TResult2>;
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(
      onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null,
    ): $Utils.JsPromise<T | TResult>;
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>;
  }

  /**
   * Fields of the UserPreference model
   */
  interface UserPreferenceFieldRefs {
    readonly id: FieldRef<"UserPreference", "String">;
    readonly user_id: FieldRef<"UserPreference", "String">;
    readonly risk_alerts: FieldRef<"UserPreference", "Boolean">;
    readonly silent_guardian: FieldRef<"UserPreference", "Boolean">;
    readonly location_sharing: FieldRef<"UserPreference", "Boolean">;
  }

  // Custom InputTypes
  /**
   * UserPreference findUnique
   */
  export type UserPreferenceFindUniqueArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null;
    /**
     * Filter, which UserPreference to fetch.
     */
    where: UserPreferenceWhereUniqueInput;
  };

  /**
   * UserPreference findUniqueOrThrow
   */
  export type UserPreferenceFindUniqueOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null;
    /**
     * Filter, which UserPreference to fetch.
     */
    where: UserPreferenceWhereUniqueInput;
  };

  /**
   * UserPreference findFirst
   */
  export type UserPreferenceFindFirstArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null;
    /**
     * Filter, which UserPreference to fetch.
     */
    where?: UserPreferenceWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of UserPreferences to fetch.
     */
    orderBy?: UserPreferenceOrderByWithRelationInput | UserPreferenceOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for UserPreferences.
     */
    cursor?: UserPreferenceWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` UserPreferences from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` UserPreferences.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of UserPreferences.
     */
    distinct?: UserPreferenceScalarFieldEnum | UserPreferenceScalarFieldEnum[];
  };

  /**
   * UserPreference findFirstOrThrow
   */
  export type UserPreferenceFindFirstOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null;
    /**
     * Filter, which UserPreference to fetch.
     */
    where?: UserPreferenceWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of UserPreferences to fetch.
     */
    orderBy?: UserPreferenceOrderByWithRelationInput | UserPreferenceOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for UserPreferences.
     */
    cursor?: UserPreferenceWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` UserPreferences from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` UserPreferences.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of UserPreferences.
     */
    distinct?: UserPreferenceScalarFieldEnum | UserPreferenceScalarFieldEnum[];
  };

  /**
   * UserPreference findMany
   */
  export type UserPreferenceFindManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null;
    /**
     * Filter, which UserPreferences to fetch.
     */
    where?: UserPreferenceWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of UserPreferences to fetch.
     */
    orderBy?: UserPreferenceOrderByWithRelationInput | UserPreferenceOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for listing UserPreferences.
     */
    cursor?: UserPreferenceWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` UserPreferences from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` UserPreferences.
     */
    skip?: number;
    distinct?: UserPreferenceScalarFieldEnum | UserPreferenceScalarFieldEnum[];
  };

  /**
   * UserPreference create
   */
  export type UserPreferenceCreateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null;
    /**
     * The data needed to create a UserPreference.
     */
    data: XOR<UserPreferenceCreateInput, UserPreferenceUncheckedCreateInput>;
  };

  /**
   * UserPreference createMany
   */
  export type UserPreferenceCreateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to create many UserPreferences.
     */
    data: UserPreferenceCreateManyInput | UserPreferenceCreateManyInput[];
    skipDuplicates?: boolean;
  };

  /**
   * UserPreference createManyAndReturn
   */
  export type UserPreferenceCreateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelectCreateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null;
    /**
     * The data used to create many UserPreferences.
     */
    data: UserPreferenceCreateManyInput | UserPreferenceCreateManyInput[];
    skipDuplicates?: boolean;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceIncludeCreateManyAndReturn<ExtArgs> | null;
  };

  /**
   * UserPreference update
   */
  export type UserPreferenceUpdateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null;
    /**
     * The data needed to update a UserPreference.
     */
    data: XOR<UserPreferenceUpdateInput, UserPreferenceUncheckedUpdateInput>;
    /**
     * Choose, which UserPreference to update.
     */
    where: UserPreferenceWhereUniqueInput;
  };

  /**
   * UserPreference updateMany
   */
  export type UserPreferenceUpdateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to update UserPreferences.
     */
    data: XOR<UserPreferenceUpdateManyMutationInput, UserPreferenceUncheckedUpdateManyInput>;
    /**
     * Filter which UserPreferences to update
     */
    where?: UserPreferenceWhereInput;
    /**
     * Limit how many UserPreferences to update.
     */
    limit?: number;
  };

  /**
   * UserPreference updateManyAndReturn
   */
  export type UserPreferenceUpdateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelectUpdateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null;
    /**
     * The data used to update UserPreferences.
     */
    data: XOR<UserPreferenceUpdateManyMutationInput, UserPreferenceUncheckedUpdateManyInput>;
    /**
     * Filter which UserPreferences to update
     */
    where?: UserPreferenceWhereInput;
    /**
     * Limit how many UserPreferences to update.
     */
    limit?: number;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceIncludeUpdateManyAndReturn<ExtArgs> | null;
  };

  /**
   * UserPreference upsert
   */
  export type UserPreferenceUpsertArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null;
    /**
     * The filter to search for the UserPreference to update in case it exists.
     */
    where: UserPreferenceWhereUniqueInput;
    /**
     * In case the UserPreference found by the `where` argument doesn't exist, create a new UserPreference with this data.
     */
    create: XOR<UserPreferenceCreateInput, UserPreferenceUncheckedCreateInput>;
    /**
     * In case the UserPreference was found with the provided `where` argument, update it with this data.
     */
    update: XOR<UserPreferenceUpdateInput, UserPreferenceUncheckedUpdateInput>;
  };

  /**
   * UserPreference delete
   */
  export type UserPreferenceDeleteArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null;
    /**
     * Filter which UserPreference to delete.
     */
    where: UserPreferenceWhereUniqueInput;
  };

  /**
   * UserPreference deleteMany
   */
  export type UserPreferenceDeleteManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which UserPreferences to delete
     */
    where?: UserPreferenceWhereInput;
    /**
     * Limit how many UserPreferences to delete.
     */
    limit?: number;
  };

  /**
   * UserPreference without action
   */
  export type UserPreferenceDefaultArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null;
  };

  /**
   * Model RideVerification
   */

  export type AggregateRideVerification = {
    _count: RideVerificationCountAggregateOutputType | null;
    _avg: RideVerificationAvgAggregateOutputType | null;
    _sum: RideVerificationSumAggregateOutputType | null;
    _min: RideVerificationMinAggregateOutputType | null;
    _max: RideVerificationMaxAggregateOutputType | null;
  };

  export type RideVerificationAvgAggregateOutputType = {
    safety_score: number | null;
  };

  export type RideVerificationSumAggregateOutputType = {
    safety_score: number | null;
  };

  export type RideVerificationMinAggregateOutputType = {
    id: string | null;
    user_id: string | null;
    vehicle_number: string | null;
    driver_name: string | null;
    ride_provider: string | null;
    verification_status: string | null;
    safety_score: number | null;
    verification_time: Date | null;
    pickup_location: string | null;
    destination: string | null;
    created_at: Date | null;
  };

  export type RideVerificationMaxAggregateOutputType = {
    id: string | null;
    user_id: string | null;
    vehicle_number: string | null;
    driver_name: string | null;
    ride_provider: string | null;
    verification_status: string | null;
    safety_score: number | null;
    verification_time: Date | null;
    pickup_location: string | null;
    destination: string | null;
    created_at: Date | null;
  };

  export type RideVerificationCountAggregateOutputType = {
    id: number;
    user_id: number;
    vehicle_number: number;
    driver_name: number;
    ride_provider: number;
    verification_status: number;
    safety_score: number;
    verification_time: number;
    pickup_location: number;
    destination: number;
    created_at: number;
    _all: number;
  };

  export type RideVerificationAvgAggregateInputType = {
    safety_score?: true;
  };

  export type RideVerificationSumAggregateInputType = {
    safety_score?: true;
  };

  export type RideVerificationMinAggregateInputType = {
    id?: true;
    user_id?: true;
    vehicle_number?: true;
    driver_name?: true;
    ride_provider?: true;
    verification_status?: true;
    safety_score?: true;
    verification_time?: true;
    pickup_location?: true;
    destination?: true;
    created_at?: true;
  };

  export type RideVerificationMaxAggregateInputType = {
    id?: true;
    user_id?: true;
    vehicle_number?: true;
    driver_name?: true;
    ride_provider?: true;
    verification_status?: true;
    safety_score?: true;
    verification_time?: true;
    pickup_location?: true;
    destination?: true;
    created_at?: true;
  };

  export type RideVerificationCountAggregateInputType = {
    id?: true;
    user_id?: true;
    vehicle_number?: true;
    driver_name?: true;
    ride_provider?: true;
    verification_status?: true;
    safety_score?: true;
    verification_time?: true;
    pickup_location?: true;
    destination?: true;
    created_at?: true;
    _all?: true;
  };

  export type RideVerificationAggregateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which RideVerification to aggregate.
     */
    where?: RideVerificationWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of RideVerifications to fetch.
     */
    orderBy?: RideVerificationOrderByWithRelationInput | RideVerificationOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the start position
     */
    cursor?: RideVerificationWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` RideVerifications from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` RideVerifications.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Count returned RideVerifications
     **/
    _count?: true | RideVerificationCountAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to average
     **/
    _avg?: RideVerificationAvgAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to sum
     **/
    _sum?: RideVerificationSumAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the minimum value
     **/
    _min?: RideVerificationMinAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the maximum value
     **/
    _max?: RideVerificationMaxAggregateInputType;
  };

  export type GetRideVerificationAggregateType<T extends RideVerificationAggregateArgs> = {
    [P in keyof T & keyof AggregateRideVerification]: P extends "_count" | "count"
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateRideVerification[P]>
      : GetScalarType<T[P], AggregateRideVerification[P]>;
  };

  export type RideVerificationGroupByArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    where?: RideVerificationWhereInput;
    orderBy?:
      RideVerificationOrderByWithAggregationInput | RideVerificationOrderByWithAggregationInput[];
    by: RideVerificationScalarFieldEnum[] | RideVerificationScalarFieldEnum;
    having?: RideVerificationScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: RideVerificationCountAggregateInputType | true;
    _avg?: RideVerificationAvgAggregateInputType;
    _sum?: RideVerificationSumAggregateInputType;
    _min?: RideVerificationMinAggregateInputType;
    _max?: RideVerificationMaxAggregateInputType;
  };

  export type RideVerificationGroupByOutputType = {
    id: string;
    user_id: string;
    vehicle_number: string;
    driver_name: string;
    ride_provider: string;
    verification_status: string;
    safety_score: number;
    verification_time: Date;
    pickup_location: string | null;
    destination: string | null;
    created_at: Date;
    _count: RideVerificationCountAggregateOutputType | null;
    _avg: RideVerificationAvgAggregateOutputType | null;
    _sum: RideVerificationSumAggregateOutputType | null;
    _min: RideVerificationMinAggregateOutputType | null;
    _max: RideVerificationMaxAggregateOutputType | null;
  };

  type GetRideVerificationGroupByPayload<T extends RideVerificationGroupByArgs> =
    Prisma.PrismaPromise<
      Array<
        PickEnumerable<RideVerificationGroupByOutputType, T["by"]> & {
          [P in keyof T & keyof RideVerificationGroupByOutputType]: P extends "_count"
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], RideVerificationGroupByOutputType[P]>
            : GetScalarType<T[P], RideVerificationGroupByOutputType[P]>;
        }
      >
    >;

  export type RideVerificationSelect<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      vehicle_number?: boolean;
      driver_name?: boolean;
      ride_provider?: boolean;
      verification_status?: boolean;
      safety_score?: boolean;
      verification_time?: boolean;
      pickup_location?: boolean;
      destination?: boolean;
      created_at?: boolean;
      user?: boolean | UserDefaultArgs<ExtArgs>;
    },
    ExtArgs["result"]["rideVerification"]
  >;

  export type RideVerificationSelectCreateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      vehicle_number?: boolean;
      driver_name?: boolean;
      ride_provider?: boolean;
      verification_status?: boolean;
      safety_score?: boolean;
      verification_time?: boolean;
      pickup_location?: boolean;
      destination?: boolean;
      created_at?: boolean;
      user?: boolean | UserDefaultArgs<ExtArgs>;
    },
    ExtArgs["result"]["rideVerification"]
  >;

  export type RideVerificationSelectUpdateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetSelect<
    {
      id?: boolean;
      user_id?: boolean;
      vehicle_number?: boolean;
      driver_name?: boolean;
      ride_provider?: boolean;
      verification_status?: boolean;
      safety_score?: boolean;
      verification_time?: boolean;
      pickup_location?: boolean;
      destination?: boolean;
      created_at?: boolean;
      user?: boolean | UserDefaultArgs<ExtArgs>;
    },
    ExtArgs["result"]["rideVerification"]
  >;

  export type RideVerificationSelectScalar = {
    id?: boolean;
    user_id?: boolean;
    vehicle_number?: boolean;
    driver_name?: boolean;
    ride_provider?: boolean;
    verification_status?: boolean;
    safety_score?: boolean;
    verification_time?: boolean;
    pickup_location?: boolean;
    destination?: boolean;
    created_at?: boolean;
  };

  export type RideVerificationOmit<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = $Extensions.GetOmit<
    | "id"
    | "user_id"
    | "vehicle_number"
    | "driver_name"
    | "ride_provider"
    | "verification_status"
    | "safety_score"
    | "verification_time"
    | "pickup_location"
    | "destination"
    | "created_at",
    ExtArgs["result"]["rideVerification"]
  >;
  export type RideVerificationInclude<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };
  export type RideVerificationIncludeCreateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };
  export type RideVerificationIncludeUpdateManyAndReturn<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    user?: boolean | UserDefaultArgs<ExtArgs>;
  };

  export type $RideVerificationPayload<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    name: "RideVerification";
    objects: {
      user: Prisma.$UserPayload<ExtArgs>;
    };
    scalars: $Extensions.GetPayloadResult<
      {
        id: string;
        user_id: string;
        vehicle_number: string;
        driver_name: string;
        ride_provider: string;
        verification_status: string;
        safety_score: number;
        verification_time: Date;
        pickup_location: string | null;
        destination: string | null;
        created_at: Date;
      },
      ExtArgs["result"]["rideVerification"]
    >;
    composites: {};
  };

  type RideVerificationGetPayload<
    S extends boolean | null | undefined | RideVerificationDefaultArgs,
  > = $Result.GetResult<Prisma.$RideVerificationPayload, S>;

  type RideVerificationCountArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = Omit<RideVerificationFindManyArgs, "select" | "include" | "distinct" | "omit"> & {
    select?: RideVerificationCountAggregateInputType | true;
  };

  export interface RideVerificationDelegate<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > {
    [K: symbol]: {
      types: Prisma.TypeMap<ExtArgs>["model"]["RideVerification"];
      meta: { name: "RideVerification" };
    };
    /**
     * Find zero or one RideVerification that matches the filter.
     * @param {RideVerificationFindUniqueArgs} args - Arguments to find a RideVerification
     * @example
     * // Get one RideVerification
     * const rideVerification = await prisma.rideVerification.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends RideVerificationFindUniqueArgs>(
      args: SelectSubset<T, RideVerificationFindUniqueArgs<ExtArgs>>,
    ): Prisma__RideVerificationClient<
      $Result.GetResult<
        Prisma.$RideVerificationPayload<ExtArgs>,
        T,
        "findUnique",
        GlobalOmitOptions
      > | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find one RideVerification that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {RideVerificationFindUniqueOrThrowArgs} args - Arguments to find a RideVerification
     * @example
     * // Get one RideVerification
     * const rideVerification = await prisma.rideVerification.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends RideVerificationFindUniqueOrThrowArgs>(
      args: SelectSubset<T, RideVerificationFindUniqueOrThrowArgs<ExtArgs>>,
    ): Prisma__RideVerificationClient<
      $Result.GetResult<
        Prisma.$RideVerificationPayload<ExtArgs>,
        T,
        "findUniqueOrThrow",
        GlobalOmitOptions
      >,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first RideVerification that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RideVerificationFindFirstArgs} args - Arguments to find a RideVerification
     * @example
     * // Get one RideVerification
     * const rideVerification = await prisma.rideVerification.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends RideVerificationFindFirstArgs>(
      args?: SelectSubset<T, RideVerificationFindFirstArgs<ExtArgs>>,
    ): Prisma__RideVerificationClient<
      $Result.GetResult<
        Prisma.$RideVerificationPayload<ExtArgs>,
        T,
        "findFirst",
        GlobalOmitOptions
      > | null,
      null,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find the first RideVerification that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RideVerificationFindFirstOrThrowArgs} args - Arguments to find a RideVerification
     * @example
     * // Get one RideVerification
     * const rideVerification = await prisma.rideVerification.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends RideVerificationFindFirstOrThrowArgs>(
      args?: SelectSubset<T, RideVerificationFindFirstOrThrowArgs<ExtArgs>>,
    ): Prisma__RideVerificationClient<
      $Result.GetResult<
        Prisma.$RideVerificationPayload<ExtArgs>,
        T,
        "findFirstOrThrow",
        GlobalOmitOptions
      >,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Find zero or more RideVerifications that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RideVerificationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all RideVerifications
     * const rideVerifications = await prisma.rideVerification.findMany()
     *
     * // Get first 10 RideVerifications
     * const rideVerifications = await prisma.rideVerification.findMany({ take: 10 })
     *
     * // Only select the `id`
     * const rideVerificationWithIdOnly = await prisma.rideVerification.findMany({ select: { id: true } })
     *
     */
    findMany<T extends RideVerificationFindManyArgs>(
      args?: SelectSubset<T, RideVerificationFindManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<Prisma.$RideVerificationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>
    >;

    /**
     * Create a RideVerification.
     * @param {RideVerificationCreateArgs} args - Arguments to create a RideVerification.
     * @example
     * // Create one RideVerification
     * const RideVerification = await prisma.rideVerification.create({
     *   data: {
     *     // ... data to create a RideVerification
     *   }
     * })
     *
     */
    create<T extends RideVerificationCreateArgs>(
      args: SelectSubset<T, RideVerificationCreateArgs<ExtArgs>>,
    ): Prisma__RideVerificationClient<
      $Result.GetResult<Prisma.$RideVerificationPayload<ExtArgs>, T, "create", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Create many RideVerifications.
     * @param {RideVerificationCreateManyArgs} args - Arguments to create many RideVerifications.
     * @example
     * // Create many RideVerifications
     * const rideVerification = await prisma.rideVerification.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     */
    createMany<T extends RideVerificationCreateManyArgs>(
      args?: SelectSubset<T, RideVerificationCreateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Create many RideVerifications and returns the data saved in the database.
     * @param {RideVerificationCreateManyAndReturnArgs} args - Arguments to create many RideVerifications.
     * @example
     * // Create many RideVerifications
     * const rideVerification = await prisma.rideVerification.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Create many RideVerifications and only return the `id`
     * const rideVerificationWithIdOnly = await prisma.rideVerification.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    createManyAndReturn<T extends RideVerificationCreateManyAndReturnArgs>(
      args?: SelectSubset<T, RideVerificationCreateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<
        Prisma.$RideVerificationPayload<ExtArgs>,
        T,
        "createManyAndReturn",
        GlobalOmitOptions
      >
    >;

    /**
     * Delete a RideVerification.
     * @param {RideVerificationDeleteArgs} args - Arguments to delete one RideVerification.
     * @example
     * // Delete one RideVerification
     * const RideVerification = await prisma.rideVerification.delete({
     *   where: {
     *     // ... filter to delete one RideVerification
     *   }
     * })
     *
     */
    delete<T extends RideVerificationDeleteArgs>(
      args: SelectSubset<T, RideVerificationDeleteArgs<ExtArgs>>,
    ): Prisma__RideVerificationClient<
      $Result.GetResult<Prisma.$RideVerificationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Update one RideVerification.
     * @param {RideVerificationUpdateArgs} args - Arguments to update one RideVerification.
     * @example
     * // Update one RideVerification
     * const rideVerification = await prisma.rideVerification.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    update<T extends RideVerificationUpdateArgs>(
      args: SelectSubset<T, RideVerificationUpdateArgs<ExtArgs>>,
    ): Prisma__RideVerificationClient<
      $Result.GetResult<Prisma.$RideVerificationPayload<ExtArgs>, T, "update", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Delete zero or more RideVerifications.
     * @param {RideVerificationDeleteManyArgs} args - Arguments to filter RideVerifications to delete.
     * @example
     * // Delete a few RideVerifications
     * const { count } = await prisma.rideVerification.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     *
     */
    deleteMany<T extends RideVerificationDeleteManyArgs>(
      args?: SelectSubset<T, RideVerificationDeleteManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more RideVerifications.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RideVerificationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many RideVerifications
     * const rideVerification = await prisma.rideVerification.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    updateMany<T extends RideVerificationUpdateManyArgs>(
      args: SelectSubset<T, RideVerificationUpdateManyArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<BatchPayload>;

    /**
     * Update zero or more RideVerifications and returns the data updated in the database.
     * @param {RideVerificationUpdateManyAndReturnArgs} args - Arguments to update many RideVerifications.
     * @example
     * // Update many RideVerifications
     * const rideVerification = await prisma.rideVerification.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Update zero or more RideVerifications and only return the `id`
     * const rideVerificationWithIdOnly = await prisma.rideVerification.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    updateManyAndReturn<T extends RideVerificationUpdateManyAndReturnArgs>(
      args: SelectSubset<T, RideVerificationUpdateManyAndReturnArgs<ExtArgs>>,
    ): Prisma.PrismaPromise<
      $Result.GetResult<
        Prisma.$RideVerificationPayload<ExtArgs>,
        T,
        "updateManyAndReturn",
        GlobalOmitOptions
      >
    >;

    /**
     * Create or update one RideVerification.
     * @param {RideVerificationUpsertArgs} args - Arguments to update or create a RideVerification.
     * @example
     * // Update or create a RideVerification
     * const rideVerification = await prisma.rideVerification.upsert({
     *   create: {
     *     // ... data to create a RideVerification
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the RideVerification we want to update
     *   }
     * })
     */
    upsert<T extends RideVerificationUpsertArgs>(
      args: SelectSubset<T, RideVerificationUpsertArgs<ExtArgs>>,
    ): Prisma__RideVerificationClient<
      $Result.GetResult<Prisma.$RideVerificationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>,
      never,
      ExtArgs,
      GlobalOmitOptions
    >;

    /**
     * Count the number of RideVerifications.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RideVerificationCountArgs} args - Arguments to filter RideVerifications to count.
     * @example
     * // Count the number of RideVerifications
     * const count = await prisma.rideVerification.count({
     *   where: {
     *     // ... the filter for the RideVerifications we want to count
     *   }
     * })
     **/
    count<T extends RideVerificationCountArgs>(
      args?: Subset<T, RideVerificationCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<"select", any>
        ? T["select"] extends true
          ? number
          : GetScalarType<T["select"], RideVerificationCountAggregateOutputType>
        : number
    >;

    /**
     * Allows you to perform aggregations operations on a RideVerification.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RideVerificationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
     **/
    aggregate<T extends RideVerificationAggregateArgs>(
      args: Subset<T, RideVerificationAggregateArgs>,
    ): Prisma.PrismaPromise<GetRideVerificationAggregateType<T>>;

    /**
     * Group by RideVerification.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RideVerificationGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     *
     **/
    groupBy<
      T extends RideVerificationGroupByArgs,
      HasSelectOrTake extends Or<Extends<"skip", Keys<T>>, Extends<"take", Keys<T>>>,
      OrderByArg extends (True extends HasSelectOrTake
        ? { orderBy: RideVerificationGroupByArgs["orderBy"] }
        : { orderBy?: RideVerificationGroupByArgs["orderBy"] }),
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T["orderBy"]>>>,
      ByFields extends MaybeTupleToUnion<T["by"]>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T["having"]>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends (T["by"] extends never[] ? True : False),
      InputErrors extends (ByEmpty extends True
        ? `Error: "by" must not be empty.`
        : HavingValid extends False
          ? {
              [P in HavingFields]: P extends ByFields
                ? never
                : P extends string
                  ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
                  : [Error, "Field ", P, ` in "having" needs to be provided in "by"`];
            }[HavingFields]
          : "take" extends Keys<T>
            ? "orderBy" extends Keys<T>
              ? ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]
              : 'Error: If you provide "take", you also need to provide "orderBy"'
            : "skip" extends Keys<T>
              ? "orderBy" extends Keys<T>
                ? ByValid extends True
                  ? {}
                  : {
                      [P in OrderFields]: P extends ByFields
                        ? never
                        : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                    }[OrderFields]
                : 'Error: If you provide "skip", you also need to provide "orderBy"'
              : ByValid extends True
                ? {}
                : {
                    [P in OrderFields]: P extends ByFields
                      ? never
                      : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
                  }[OrderFields]),
    >(
      args: SubsetIntersection<T, RideVerificationGroupByArgs, OrderByArg> & InputErrors,
    ): {} extends InputErrors
      ? GetRideVerificationGroupByPayload<T>
      : Prisma.PrismaPromise<InputErrors>;
    /**
     * Fields of the RideVerification model
     */
    readonly fields: RideVerificationFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for RideVerification.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__RideVerificationClient<
    T,
    Null = never,
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
    GlobalOmitOptions = {},
  > extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    user<T extends UserDefaultArgs<ExtArgs> = {}>(
      args?: Subset<T, UserDefaultArgs<ExtArgs>>,
    ): Prisma__UserClient<
      | $Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>
      | Null,
      Null,
      ExtArgs,
      GlobalOmitOptions
    >;
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(
      onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null,
      onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null,
    ): $Utils.JsPromise<TResult1 | TResult2>;
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(
      onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null,
    ): $Utils.JsPromise<T | TResult>;
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>;
  }

  /**
   * Fields of the RideVerification model
   */
  interface RideVerificationFieldRefs {
    readonly id: FieldRef<"RideVerification", "String">;
    readonly user_id: FieldRef<"RideVerification", "String">;
    readonly vehicle_number: FieldRef<"RideVerification", "String">;
    readonly driver_name: FieldRef<"RideVerification", "String">;
    readonly ride_provider: FieldRef<"RideVerification", "String">;
    readonly verification_status: FieldRef<"RideVerification", "String">;
    readonly safety_score: FieldRef<"RideVerification", "Int">;
    readonly verification_time: FieldRef<"RideVerification", "DateTime">;
    readonly pickup_location: FieldRef<"RideVerification", "String">;
    readonly destination: FieldRef<"RideVerification", "String">;
    readonly created_at: FieldRef<"RideVerification", "DateTime">;
  }

  // Custom InputTypes
  /**
   * RideVerification findUnique
   */
  export type RideVerificationFindUniqueArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the RideVerification
     */
    select?: RideVerificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the RideVerification
     */
    omit?: RideVerificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RideVerificationInclude<ExtArgs> | null;
    /**
     * Filter, which RideVerification to fetch.
     */
    where: RideVerificationWhereUniqueInput;
  };

  /**
   * RideVerification findUniqueOrThrow
   */
  export type RideVerificationFindUniqueOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the RideVerification
     */
    select?: RideVerificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the RideVerification
     */
    omit?: RideVerificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RideVerificationInclude<ExtArgs> | null;
    /**
     * Filter, which RideVerification to fetch.
     */
    where: RideVerificationWhereUniqueInput;
  };

  /**
   * RideVerification findFirst
   */
  export type RideVerificationFindFirstArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the RideVerification
     */
    select?: RideVerificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the RideVerification
     */
    omit?: RideVerificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RideVerificationInclude<ExtArgs> | null;
    /**
     * Filter, which RideVerification to fetch.
     */
    where?: RideVerificationWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of RideVerifications to fetch.
     */
    orderBy?: RideVerificationOrderByWithRelationInput | RideVerificationOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for RideVerifications.
     */
    cursor?: RideVerificationWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` RideVerifications from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` RideVerifications.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of RideVerifications.
     */
    distinct?: RideVerificationScalarFieldEnum | RideVerificationScalarFieldEnum[];
  };

  /**
   * RideVerification findFirstOrThrow
   */
  export type RideVerificationFindFirstOrThrowArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the RideVerification
     */
    select?: RideVerificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the RideVerification
     */
    omit?: RideVerificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RideVerificationInclude<ExtArgs> | null;
    /**
     * Filter, which RideVerification to fetch.
     */
    where?: RideVerificationWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of RideVerifications to fetch.
     */
    orderBy?: RideVerificationOrderByWithRelationInput | RideVerificationOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for RideVerifications.
     */
    cursor?: RideVerificationWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` RideVerifications from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` RideVerifications.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of RideVerifications.
     */
    distinct?: RideVerificationScalarFieldEnum | RideVerificationScalarFieldEnum[];
  };

  /**
   * RideVerification findMany
   */
  export type RideVerificationFindManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the RideVerification
     */
    select?: RideVerificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the RideVerification
     */
    omit?: RideVerificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RideVerificationInclude<ExtArgs> | null;
    /**
     * Filter, which RideVerifications to fetch.
     */
    where?: RideVerificationWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of RideVerifications to fetch.
     */
    orderBy?: RideVerificationOrderByWithRelationInput | RideVerificationOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for listing RideVerifications.
     */
    cursor?: RideVerificationWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` RideVerifications from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` RideVerifications.
     */
    skip?: number;
    distinct?: RideVerificationScalarFieldEnum | RideVerificationScalarFieldEnum[];
  };

  /**
   * RideVerification create
   */
  export type RideVerificationCreateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the RideVerification
     */
    select?: RideVerificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the RideVerification
     */
    omit?: RideVerificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RideVerificationInclude<ExtArgs> | null;
    /**
     * The data needed to create a RideVerification.
     */
    data: XOR<RideVerificationCreateInput, RideVerificationUncheckedCreateInput>;
  };

  /**
   * RideVerification createMany
   */
  export type RideVerificationCreateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to create many RideVerifications.
     */
    data: RideVerificationCreateManyInput | RideVerificationCreateManyInput[];
    skipDuplicates?: boolean;
  };

  /**
   * RideVerification createManyAndReturn
   */
  export type RideVerificationCreateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the RideVerification
     */
    select?: RideVerificationSelectCreateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the RideVerification
     */
    omit?: RideVerificationOmit<ExtArgs> | null;
    /**
     * The data used to create many RideVerifications.
     */
    data: RideVerificationCreateManyInput | RideVerificationCreateManyInput[];
    skipDuplicates?: boolean;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RideVerificationIncludeCreateManyAndReturn<ExtArgs> | null;
  };

  /**
   * RideVerification update
   */
  export type RideVerificationUpdateArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the RideVerification
     */
    select?: RideVerificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the RideVerification
     */
    omit?: RideVerificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RideVerificationInclude<ExtArgs> | null;
    /**
     * The data needed to update a RideVerification.
     */
    data: XOR<RideVerificationUpdateInput, RideVerificationUncheckedUpdateInput>;
    /**
     * Choose, which RideVerification to update.
     */
    where: RideVerificationWhereUniqueInput;
  };

  /**
   * RideVerification updateMany
   */
  export type RideVerificationUpdateManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * The data used to update RideVerifications.
     */
    data: XOR<RideVerificationUpdateManyMutationInput, RideVerificationUncheckedUpdateManyInput>;
    /**
     * Filter which RideVerifications to update
     */
    where?: RideVerificationWhereInput;
    /**
     * Limit how many RideVerifications to update.
     */
    limit?: number;
  };

  /**
   * RideVerification updateManyAndReturn
   */
  export type RideVerificationUpdateManyAndReturnArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the RideVerification
     */
    select?: RideVerificationSelectUpdateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the RideVerification
     */
    omit?: RideVerificationOmit<ExtArgs> | null;
    /**
     * The data used to update RideVerifications.
     */
    data: XOR<RideVerificationUpdateManyMutationInput, RideVerificationUncheckedUpdateManyInput>;
    /**
     * Filter which RideVerifications to update
     */
    where?: RideVerificationWhereInput;
    /**
     * Limit how many RideVerifications to update.
     */
    limit?: number;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RideVerificationIncludeUpdateManyAndReturn<ExtArgs> | null;
  };

  /**
   * RideVerification upsert
   */
  export type RideVerificationUpsertArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the RideVerification
     */
    select?: RideVerificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the RideVerification
     */
    omit?: RideVerificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RideVerificationInclude<ExtArgs> | null;
    /**
     * The filter to search for the RideVerification to update in case it exists.
     */
    where: RideVerificationWhereUniqueInput;
    /**
     * In case the RideVerification found by the `where` argument doesn't exist, create a new RideVerification with this data.
     */
    create: XOR<RideVerificationCreateInput, RideVerificationUncheckedCreateInput>;
    /**
     * In case the RideVerification was found with the provided `where` argument, update it with this data.
     */
    update: XOR<RideVerificationUpdateInput, RideVerificationUncheckedUpdateInput>;
  };

  /**
   * RideVerification delete
   */
  export type RideVerificationDeleteArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the RideVerification
     */
    select?: RideVerificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the RideVerification
     */
    omit?: RideVerificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RideVerificationInclude<ExtArgs> | null;
    /**
     * Filter which RideVerification to delete.
     */
    where: RideVerificationWhereUniqueInput;
  };

  /**
   * RideVerification deleteMany
   */
  export type RideVerificationDeleteManyArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Filter which RideVerifications to delete
     */
    where?: RideVerificationWhereInput;
    /**
     * Limit how many RideVerifications to delete.
     */
    limit?: number;
  };

  /**
   * RideVerification without action
   */
  export type RideVerificationDefaultArgs<
    ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs,
  > = {
    /**
     * Select specific fields to fetch from the RideVerification
     */
    select?: RideVerificationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the RideVerification
     */
    omit?: RideVerificationOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RideVerificationInclude<ExtArgs> | null;
  };

  /**
   * Enums
   */

  export const TransactionIsolationLevel: {
    ReadUncommitted: "ReadUncommitted";
    ReadCommitted: "ReadCommitted";
    RepeatableRead: "RepeatableRead";
    Serializable: "Serializable";
  };

  export type TransactionIsolationLevel =
    (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel];

  export const UserScalarFieldEnum: {
    id: "id";
    full_name: "full_name";
    email: "email";
    phone: "phone";
    password_hash: "password_hash";
    emergency_contact_name: "emergency_contact_name";
    emergency_contact_number: "emergency_contact_number";
    profile_image: "profile_image";
    safety_score: "safety_score";
    created_at: "created_at";
    updated_at: "updated_at";
    username: "username";
    dob: "dob";
    gender: "gender";
    address_location: "address_location";
    address_city: "address_city";
    address_state: "address_state";
    address_country: "address_country";
    address_pincode: "address_pincode";
    emergency_contacts: "emergency_contacts";
    medical_blood_group: "medical_blood_group";
    medical_allergies: "medical_allergies";
    medical_conditions: "medical_conditions";
    medical_notes: "medical_notes";
    notif_journey_alerts: "notif_journey_alerts";
    notif_emergency_notifs: "notif_emergency_notifs";
    notif_community_updates: "notif_community_updates";
    notif_email_notifications: "notif_email_notifications";
    notif_sms_alerts: "notif_sms_alerts";
    notif_push_notifications: "notif_push_notifications";
    priv_location_sharing: "priv_location_sharing";
    priv_trusted_contacts: "priv_trusted_contacts";
    priv_journey_history: "priv_journey_history";
    priv_anonymous_reports: "priv_anonymous_reports";
    priv_profile_visibility: "priv_profile_visibility";
    membership: "membership";
    last_password_change: "last_password_change";
  };

  export type UserScalarFieldEnum = (typeof UserScalarFieldEnum)[keyof typeof UserScalarFieldEnum];

  export const SessionScalarFieldEnum: {
    id: "id";
    user_id: "user_id";
    token: "token";
    expires: "expires";
    created_at: "created_at";
  };

  export type SessionScalarFieldEnum =
    (typeof SessionScalarFieldEnum)[keyof typeof SessionScalarFieldEnum];

  export const LoginHistoryScalarFieldEnum: {
    id: "id";
    user_id: "user_id";
    ip_address: "ip_address";
    device: "device";
    browser: "browser";
    location: "location";
    login_time: "login_time";
  };

  export type LoginHistoryScalarFieldEnum =
    (typeof LoginHistoryScalarFieldEnum)[keyof typeof LoginHistoryScalarFieldEnum];

  export const PasswordResetScalarFieldEnum: {
    id: "id";
    email: "email";
    token: "token";
    expires: "expires";
    created_at: "created_at";
  };

  export type PasswordResetScalarFieldEnum =
    (typeof PasswordResetScalarFieldEnum)[keyof typeof PasswordResetScalarFieldEnum];

  export const JourneyScalarFieldEnum: {
    id: "id";
    user_id: "user_id";
    from_name: "from_name";
    to_name: "to_name";
    duration: "duration";
    distance: "distance";
    risk_level: "risk_level";
    status: "status";
    created_at: "created_at";
  };

  export type JourneyScalarFieldEnum =
    (typeof JourneyScalarFieldEnum)[keyof typeof JourneyScalarFieldEnum];

  export const ReportScalarFieldEnum: {
    id: "id";
    user_id: "user_id";
    title: "title";
    location: "location";
    time_ago: "time_ago";
    distance_away: "distance_away";
    risk_level: "risk_level";
    created_at: "created_at";
  };

  export type ReportScalarFieldEnum =
    (typeof ReportScalarFieldEnum)[keyof typeof ReportScalarFieldEnum];

  export const NotificationScalarFieldEnum: {
    id: "id";
    user_id: "user_id";
    title: "title";
    message: "message";
    read: "read";
    created_at: "created_at";
  };

  export type NotificationScalarFieldEnum =
    (typeof NotificationScalarFieldEnum)[keyof typeof NotificationScalarFieldEnum];

  export const UserPreferenceScalarFieldEnum: {
    id: "id";
    user_id: "user_id";
    risk_alerts: "risk_alerts";
    silent_guardian: "silent_guardian";
    location_sharing: "location_sharing";
  };

  export type UserPreferenceScalarFieldEnum =
    (typeof UserPreferenceScalarFieldEnum)[keyof typeof UserPreferenceScalarFieldEnum];

  export const RideVerificationScalarFieldEnum: {
    id: "id";
    user_id: "user_id";
    vehicle_number: "vehicle_number";
    driver_name: "driver_name";
    ride_provider: "ride_provider";
    verification_status: "verification_status";
    safety_score: "safety_score";
    verification_time: "verification_time";
    pickup_location: "pickup_location";
    destination: "destination";
    created_at: "created_at";
  };

  export type RideVerificationScalarFieldEnum =
    (typeof RideVerificationScalarFieldEnum)[keyof typeof RideVerificationScalarFieldEnum];

  export const SortOrder: {
    asc: "asc";
    desc: "desc";
  };

  export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder];

  export const NullableJsonNullValueInput: {
    DbNull: typeof DbNull;
    JsonNull: typeof JsonNull;
  };

  export type NullableJsonNullValueInput =
    (typeof NullableJsonNullValueInput)[keyof typeof NullableJsonNullValueInput];

  export const QueryMode: {
    default: "default";
    insensitive: "insensitive";
  };

  export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode];

  export const JsonNullValueFilter: {
    DbNull: typeof DbNull;
    JsonNull: typeof JsonNull;
    AnyNull: typeof AnyNull;
  };

  export type JsonNullValueFilter = (typeof JsonNullValueFilter)[keyof typeof JsonNullValueFilter];

  export const NullsOrder: {
    first: "first";
    last: "last";
  };

  export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder];

  /**
   * Field references
   */

  /**
   * Reference to a field of type 'String'
   */
  export type StringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, "String">;

  /**
   * Reference to a field of type 'String[]'
   */
  export type ListStringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, "String[]">;

  /**
   * Reference to a field of type 'Int'
   */
  export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, "Int">;

  /**
   * Reference to a field of type 'Int[]'
   */
  export type ListIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, "Int[]">;

  /**
   * Reference to a field of type 'DateTime'
   */
  export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, "DateTime">;

  /**
   * Reference to a field of type 'DateTime[]'
   */
  export type ListDateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<
    $PrismaModel,
    "DateTime[]"
  >;

  /**
   * Reference to a field of type 'Json'
   */
  export type JsonFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, "Json">;

  /**
   * Reference to a field of type 'QueryMode'
   */
  export type EnumQueryModeFieldRefInput<$PrismaModel> = FieldRefInputType<
    $PrismaModel,
    "QueryMode"
  >;

  /**
   * Reference to a field of type 'Boolean'
   */
  export type BooleanFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, "Boolean">;

  /**
   * Reference to a field of type 'Float'
   */
  export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, "Float">;

  /**
   * Reference to a field of type 'Float[]'
   */
  export type ListFloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, "Float[]">;

  /**
   * Deep Input Types
   */

  export type UserWhereInput = {
    AND?: UserWhereInput | UserWhereInput[];
    OR?: UserWhereInput[];
    NOT?: UserWhereInput | UserWhereInput[];
    id?: StringFilter<"User"> | string;
    full_name?: StringFilter<"User"> | string;
    email?: StringFilter<"User"> | string;
    phone?: StringFilter<"User"> | string;
    password_hash?: StringFilter<"User"> | string;
    emergency_contact_name?: StringNullableFilter<"User"> | string | null;
    emergency_contact_number?: StringNullableFilter<"User"> | string | null;
    profile_image?: StringNullableFilter<"User"> | string | null;
    safety_score?: IntFilter<"User"> | number;
    created_at?: DateTimeFilter<"User"> | Date | string;
    updated_at?: DateTimeFilter<"User"> | Date | string;
    username?: StringNullableFilter<"User"> | string | null;
    dob?: StringNullableFilter<"User"> | string | null;
    gender?: StringNullableFilter<"User"> | string | null;
    address_location?: StringNullableFilter<"User"> | string | null;
    address_city?: StringNullableFilter<"User"> | string | null;
    address_state?: StringNullableFilter<"User"> | string | null;
    address_country?: StringNullableFilter<"User"> | string | null;
    address_pincode?: StringNullableFilter<"User"> | string | null;
    emergency_contacts?: JsonNullableFilter<"User">;
    medical_blood_group?: StringNullableFilter<"User"> | string | null;
    medical_allergies?: StringNullableFilter<"User"> | string | null;
    medical_conditions?: StringNullableFilter<"User"> | string | null;
    medical_notes?: StringNullableFilter<"User"> | string | null;
    notif_journey_alerts?: BoolFilter<"User"> | boolean;
    notif_emergency_notifs?: BoolFilter<"User"> | boolean;
    notif_community_updates?: BoolFilter<"User"> | boolean;
    notif_email_notifications?: BoolFilter<"User"> | boolean;
    notif_sms_alerts?: BoolFilter<"User"> | boolean;
    notif_push_notifications?: BoolFilter<"User"> | boolean;
    priv_location_sharing?: BoolFilter<"User"> | boolean;
    priv_trusted_contacts?: BoolFilter<"User"> | boolean;
    priv_journey_history?: BoolFilter<"User"> | boolean;
    priv_anonymous_reports?: BoolFilter<"User"> | boolean;
    priv_profile_visibility?: BoolFilter<"User"> | boolean;
    membership?: StringFilter<"User"> | string;
    last_password_change?: DateTimeNullableFilter<"User"> | Date | string | null;
    login_histories?: LoginHistoryListRelationFilter;
    journeys?: JourneyListRelationFilter;
    reports?: ReportListRelationFilter;
    notifications?: NotificationListRelationFilter;
    preferences?: XOR<UserPreferenceNullableScalarRelationFilter, UserPreferenceWhereInput> | null;
    ride_verifications?: RideVerificationListRelationFilter;
  };

  export type UserOrderByWithRelationInput = {
    id?: SortOrder;
    full_name?: SortOrder;
    email?: SortOrder;
    phone?: SortOrder;
    password_hash?: SortOrder;
    emergency_contact_name?: SortOrderInput | SortOrder;
    emergency_contact_number?: SortOrderInput | SortOrder;
    profile_image?: SortOrderInput | SortOrder;
    safety_score?: SortOrder;
    created_at?: SortOrder;
    updated_at?: SortOrder;
    username?: SortOrderInput | SortOrder;
    dob?: SortOrderInput | SortOrder;
    gender?: SortOrderInput | SortOrder;
    address_location?: SortOrderInput | SortOrder;
    address_city?: SortOrderInput | SortOrder;
    address_state?: SortOrderInput | SortOrder;
    address_country?: SortOrderInput | SortOrder;
    address_pincode?: SortOrderInput | SortOrder;
    emergency_contacts?: SortOrderInput | SortOrder;
    medical_blood_group?: SortOrderInput | SortOrder;
    medical_allergies?: SortOrderInput | SortOrder;
    medical_conditions?: SortOrderInput | SortOrder;
    medical_notes?: SortOrderInput | SortOrder;
    notif_journey_alerts?: SortOrder;
    notif_emergency_notifs?: SortOrder;
    notif_community_updates?: SortOrder;
    notif_email_notifications?: SortOrder;
    notif_sms_alerts?: SortOrder;
    notif_push_notifications?: SortOrder;
    priv_location_sharing?: SortOrder;
    priv_trusted_contacts?: SortOrder;
    priv_journey_history?: SortOrder;
    priv_anonymous_reports?: SortOrder;
    priv_profile_visibility?: SortOrder;
    membership?: SortOrder;
    last_password_change?: SortOrderInput | SortOrder;
    login_histories?: LoginHistoryOrderByRelationAggregateInput;
    journeys?: JourneyOrderByRelationAggregateInput;
    reports?: ReportOrderByRelationAggregateInput;
    notifications?: NotificationOrderByRelationAggregateInput;
    preferences?: UserPreferenceOrderByWithRelationInput;
    ride_verifications?: RideVerificationOrderByRelationAggregateInput;
  };

  export type UserWhereUniqueInput = Prisma.AtLeast<
    {
      id?: string;
      email?: string;
      phone?: string;
      username?: string;
      AND?: UserWhereInput | UserWhereInput[];
      OR?: UserWhereInput[];
      NOT?: UserWhereInput | UserWhereInput[];
      full_name?: StringFilter<"User"> | string;
      password_hash?: StringFilter<"User"> | string;
      emergency_contact_name?: StringNullableFilter<"User"> | string | null;
      emergency_contact_number?: StringNullableFilter<"User"> | string | null;
      profile_image?: StringNullableFilter<"User"> | string | null;
      safety_score?: IntFilter<"User"> | number;
      created_at?: DateTimeFilter<"User"> | Date | string;
      updated_at?: DateTimeFilter<"User"> | Date | string;
      dob?: StringNullableFilter<"User"> | string | null;
      gender?: StringNullableFilter<"User"> | string | null;
      address_location?: StringNullableFilter<"User"> | string | null;
      address_city?: StringNullableFilter<"User"> | string | null;
      address_state?: StringNullableFilter<"User"> | string | null;
      address_country?: StringNullableFilter<"User"> | string | null;
      address_pincode?: StringNullableFilter<"User"> | string | null;
      emergency_contacts?: JsonNullableFilter<"User">;
      medical_blood_group?: StringNullableFilter<"User"> | string | null;
      medical_allergies?: StringNullableFilter<"User"> | string | null;
      medical_conditions?: StringNullableFilter<"User"> | string | null;
      medical_notes?: StringNullableFilter<"User"> | string | null;
      notif_journey_alerts?: BoolFilter<"User"> | boolean;
      notif_emergency_notifs?: BoolFilter<"User"> | boolean;
      notif_community_updates?: BoolFilter<"User"> | boolean;
      notif_email_notifications?: BoolFilter<"User"> | boolean;
      notif_sms_alerts?: BoolFilter<"User"> | boolean;
      notif_push_notifications?: BoolFilter<"User"> | boolean;
      priv_location_sharing?: BoolFilter<"User"> | boolean;
      priv_trusted_contacts?: BoolFilter<"User"> | boolean;
      priv_journey_history?: BoolFilter<"User"> | boolean;
      priv_anonymous_reports?: BoolFilter<"User"> | boolean;
      priv_profile_visibility?: BoolFilter<"User"> | boolean;
      membership?: StringFilter<"User"> | string;
      last_password_change?: DateTimeNullableFilter<"User"> | Date | string | null;
      login_histories?: LoginHistoryListRelationFilter;
      journeys?: JourneyListRelationFilter;
      reports?: ReportListRelationFilter;
      notifications?: NotificationListRelationFilter;
      preferences?: XOR<
        UserPreferenceNullableScalarRelationFilter,
        UserPreferenceWhereInput
      > | null;
      ride_verifications?: RideVerificationListRelationFilter;
    },
    "id" | "email" | "phone" | "username"
  >;

  export type UserOrderByWithAggregationInput = {
    id?: SortOrder;
    full_name?: SortOrder;
    email?: SortOrder;
    phone?: SortOrder;
    password_hash?: SortOrder;
    emergency_contact_name?: SortOrderInput | SortOrder;
    emergency_contact_number?: SortOrderInput | SortOrder;
    profile_image?: SortOrderInput | SortOrder;
    safety_score?: SortOrder;
    created_at?: SortOrder;
    updated_at?: SortOrder;
    username?: SortOrderInput | SortOrder;
    dob?: SortOrderInput | SortOrder;
    gender?: SortOrderInput | SortOrder;
    address_location?: SortOrderInput | SortOrder;
    address_city?: SortOrderInput | SortOrder;
    address_state?: SortOrderInput | SortOrder;
    address_country?: SortOrderInput | SortOrder;
    address_pincode?: SortOrderInput | SortOrder;
    emergency_contacts?: SortOrderInput | SortOrder;
    medical_blood_group?: SortOrderInput | SortOrder;
    medical_allergies?: SortOrderInput | SortOrder;
    medical_conditions?: SortOrderInput | SortOrder;
    medical_notes?: SortOrderInput | SortOrder;
    notif_journey_alerts?: SortOrder;
    notif_emergency_notifs?: SortOrder;
    notif_community_updates?: SortOrder;
    notif_email_notifications?: SortOrder;
    notif_sms_alerts?: SortOrder;
    notif_push_notifications?: SortOrder;
    priv_location_sharing?: SortOrder;
    priv_trusted_contacts?: SortOrder;
    priv_journey_history?: SortOrder;
    priv_anonymous_reports?: SortOrder;
    priv_profile_visibility?: SortOrder;
    membership?: SortOrder;
    last_password_change?: SortOrderInput | SortOrder;
    _count?: UserCountOrderByAggregateInput;
    _avg?: UserAvgOrderByAggregateInput;
    _max?: UserMaxOrderByAggregateInput;
    _min?: UserMinOrderByAggregateInput;
    _sum?: UserSumOrderByAggregateInput;
  };

  export type UserScalarWhereWithAggregatesInput = {
    AND?: UserScalarWhereWithAggregatesInput | UserScalarWhereWithAggregatesInput[];
    OR?: UserScalarWhereWithAggregatesInput[];
    NOT?: UserScalarWhereWithAggregatesInput | UserScalarWhereWithAggregatesInput[];
    id?: StringWithAggregatesFilter<"User"> | string;
    full_name?: StringWithAggregatesFilter<"User"> | string;
    email?: StringWithAggregatesFilter<"User"> | string;
    phone?: StringWithAggregatesFilter<"User"> | string;
    password_hash?: StringWithAggregatesFilter<"User"> | string;
    emergency_contact_name?: StringNullableWithAggregatesFilter<"User"> | string | null;
    emergency_contact_number?: StringNullableWithAggregatesFilter<"User"> | string | null;
    profile_image?: StringNullableWithAggregatesFilter<"User"> | string | null;
    safety_score?: IntWithAggregatesFilter<"User"> | number;
    created_at?: DateTimeWithAggregatesFilter<"User"> | Date | string;
    updated_at?: DateTimeWithAggregatesFilter<"User"> | Date | string;
    username?: StringNullableWithAggregatesFilter<"User"> | string | null;
    dob?: StringNullableWithAggregatesFilter<"User"> | string | null;
    gender?: StringNullableWithAggregatesFilter<"User"> | string | null;
    address_location?: StringNullableWithAggregatesFilter<"User"> | string | null;
    address_city?: StringNullableWithAggregatesFilter<"User"> | string | null;
    address_state?: StringNullableWithAggregatesFilter<"User"> | string | null;
    address_country?: StringNullableWithAggregatesFilter<"User"> | string | null;
    address_pincode?: StringNullableWithAggregatesFilter<"User"> | string | null;
    emergency_contacts?: JsonNullableWithAggregatesFilter<"User">;
    medical_blood_group?: StringNullableWithAggregatesFilter<"User"> | string | null;
    medical_allergies?: StringNullableWithAggregatesFilter<"User"> | string | null;
    medical_conditions?: StringNullableWithAggregatesFilter<"User"> | string | null;
    medical_notes?: StringNullableWithAggregatesFilter<"User"> | string | null;
    notif_journey_alerts?: BoolWithAggregatesFilter<"User"> | boolean;
    notif_emergency_notifs?: BoolWithAggregatesFilter<"User"> | boolean;
    notif_community_updates?: BoolWithAggregatesFilter<"User"> | boolean;
    notif_email_notifications?: BoolWithAggregatesFilter<"User"> | boolean;
    notif_sms_alerts?: BoolWithAggregatesFilter<"User"> | boolean;
    notif_push_notifications?: BoolWithAggregatesFilter<"User"> | boolean;
    priv_location_sharing?: BoolWithAggregatesFilter<"User"> | boolean;
    priv_trusted_contacts?: BoolWithAggregatesFilter<"User"> | boolean;
    priv_journey_history?: BoolWithAggregatesFilter<"User"> | boolean;
    priv_anonymous_reports?: BoolWithAggregatesFilter<"User"> | boolean;
    priv_profile_visibility?: BoolWithAggregatesFilter<"User"> | boolean;
    membership?: StringWithAggregatesFilter<"User"> | string;
    last_password_change?: DateTimeNullableWithAggregatesFilter<"User"> | Date | string | null;
  };

  export type SessionWhereInput = {
    AND?: SessionWhereInput | SessionWhereInput[];
    OR?: SessionWhereInput[];
    NOT?: SessionWhereInput | SessionWhereInput[];
    id?: StringFilter<"Session"> | string;
    user_id?: StringFilter<"Session"> | string;
    token?: StringFilter<"Session"> | string;
    expires?: DateTimeFilter<"Session"> | Date | string;
    created_at?: DateTimeFilter<"Session"> | Date | string;
  };

  export type SessionOrderByWithRelationInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    token?: SortOrder;
    expires?: SortOrder;
    created_at?: SortOrder;
  };

  export type SessionWhereUniqueInput = Prisma.AtLeast<
    {
      id?: string;
      token?: string;
      AND?: SessionWhereInput | SessionWhereInput[];
      OR?: SessionWhereInput[];
      NOT?: SessionWhereInput | SessionWhereInput[];
      user_id?: StringFilter<"Session"> | string;
      expires?: DateTimeFilter<"Session"> | Date | string;
      created_at?: DateTimeFilter<"Session"> | Date | string;
    },
    "id" | "token"
  >;

  export type SessionOrderByWithAggregationInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    token?: SortOrder;
    expires?: SortOrder;
    created_at?: SortOrder;
    _count?: SessionCountOrderByAggregateInput;
    _max?: SessionMaxOrderByAggregateInput;
    _min?: SessionMinOrderByAggregateInput;
  };

  export type SessionScalarWhereWithAggregatesInput = {
    AND?: SessionScalarWhereWithAggregatesInput | SessionScalarWhereWithAggregatesInput[];
    OR?: SessionScalarWhereWithAggregatesInput[];
    NOT?: SessionScalarWhereWithAggregatesInput | SessionScalarWhereWithAggregatesInput[];
    id?: StringWithAggregatesFilter<"Session"> | string;
    user_id?: StringWithAggregatesFilter<"Session"> | string;
    token?: StringWithAggregatesFilter<"Session"> | string;
    expires?: DateTimeWithAggregatesFilter<"Session"> | Date | string;
    created_at?: DateTimeWithAggregatesFilter<"Session"> | Date | string;
  };

  export type LoginHistoryWhereInput = {
    AND?: LoginHistoryWhereInput | LoginHistoryWhereInput[];
    OR?: LoginHistoryWhereInput[];
    NOT?: LoginHistoryWhereInput | LoginHistoryWhereInput[];
    id?: StringFilter<"LoginHistory"> | string;
    user_id?: StringFilter<"LoginHistory"> | string;
    ip_address?: StringNullableFilter<"LoginHistory"> | string | null;
    device?: StringNullableFilter<"LoginHistory"> | string | null;
    browser?: StringNullableFilter<"LoginHistory"> | string | null;
    location?: StringNullableFilter<"LoginHistory"> | string | null;
    login_time?: DateTimeFilter<"LoginHistory"> | Date | string;
    user?: XOR<UserScalarRelationFilter, UserWhereInput>;
  };

  export type LoginHistoryOrderByWithRelationInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    ip_address?: SortOrderInput | SortOrder;
    device?: SortOrderInput | SortOrder;
    browser?: SortOrderInput | SortOrder;
    location?: SortOrderInput | SortOrder;
    login_time?: SortOrder;
    user?: UserOrderByWithRelationInput;
  };

  export type LoginHistoryWhereUniqueInput = Prisma.AtLeast<
    {
      id?: string;
      AND?: LoginHistoryWhereInput | LoginHistoryWhereInput[];
      OR?: LoginHistoryWhereInput[];
      NOT?: LoginHistoryWhereInput | LoginHistoryWhereInput[];
      user_id?: StringFilter<"LoginHistory"> | string;
      ip_address?: StringNullableFilter<"LoginHistory"> | string | null;
      device?: StringNullableFilter<"LoginHistory"> | string | null;
      browser?: StringNullableFilter<"LoginHistory"> | string | null;
      location?: StringNullableFilter<"LoginHistory"> | string | null;
      login_time?: DateTimeFilter<"LoginHistory"> | Date | string;
      user?: XOR<UserScalarRelationFilter, UserWhereInput>;
    },
    "id"
  >;

  export type LoginHistoryOrderByWithAggregationInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    ip_address?: SortOrderInput | SortOrder;
    device?: SortOrderInput | SortOrder;
    browser?: SortOrderInput | SortOrder;
    location?: SortOrderInput | SortOrder;
    login_time?: SortOrder;
    _count?: LoginHistoryCountOrderByAggregateInput;
    _max?: LoginHistoryMaxOrderByAggregateInput;
    _min?: LoginHistoryMinOrderByAggregateInput;
  };

  export type LoginHistoryScalarWhereWithAggregatesInput = {
    AND?: LoginHistoryScalarWhereWithAggregatesInput | LoginHistoryScalarWhereWithAggregatesInput[];
    OR?: LoginHistoryScalarWhereWithAggregatesInput[];
    NOT?: LoginHistoryScalarWhereWithAggregatesInput | LoginHistoryScalarWhereWithAggregatesInput[];
    id?: StringWithAggregatesFilter<"LoginHistory"> | string;
    user_id?: StringWithAggregatesFilter<"LoginHistory"> | string;
    ip_address?: StringNullableWithAggregatesFilter<"LoginHistory"> | string | null;
    device?: StringNullableWithAggregatesFilter<"LoginHistory"> | string | null;
    browser?: StringNullableWithAggregatesFilter<"LoginHistory"> | string | null;
    location?: StringNullableWithAggregatesFilter<"LoginHistory"> | string | null;
    login_time?: DateTimeWithAggregatesFilter<"LoginHistory"> | Date | string;
  };

  export type PasswordResetWhereInput = {
    AND?: PasswordResetWhereInput | PasswordResetWhereInput[];
    OR?: PasswordResetWhereInput[];
    NOT?: PasswordResetWhereInput | PasswordResetWhereInput[];
    id?: StringFilter<"PasswordReset"> | string;
    email?: StringFilter<"PasswordReset"> | string;
    token?: StringFilter<"PasswordReset"> | string;
    expires?: DateTimeFilter<"PasswordReset"> | Date | string;
    created_at?: DateTimeFilter<"PasswordReset"> | Date | string;
  };

  export type PasswordResetOrderByWithRelationInput = {
    id?: SortOrder;
    email?: SortOrder;
    token?: SortOrder;
    expires?: SortOrder;
    created_at?: SortOrder;
  };

  export type PasswordResetWhereUniqueInput = Prisma.AtLeast<
    {
      id?: string;
      token?: string;
      AND?: PasswordResetWhereInput | PasswordResetWhereInput[];
      OR?: PasswordResetWhereInput[];
      NOT?: PasswordResetWhereInput | PasswordResetWhereInput[];
      email?: StringFilter<"PasswordReset"> | string;
      expires?: DateTimeFilter<"PasswordReset"> | Date | string;
      created_at?: DateTimeFilter<"PasswordReset"> | Date | string;
    },
    "id" | "token"
  >;

  export type PasswordResetOrderByWithAggregationInput = {
    id?: SortOrder;
    email?: SortOrder;
    token?: SortOrder;
    expires?: SortOrder;
    created_at?: SortOrder;
    _count?: PasswordResetCountOrderByAggregateInput;
    _max?: PasswordResetMaxOrderByAggregateInput;
    _min?: PasswordResetMinOrderByAggregateInput;
  };

  export type PasswordResetScalarWhereWithAggregatesInput = {
    AND?:
      PasswordResetScalarWhereWithAggregatesInput | PasswordResetScalarWhereWithAggregatesInput[];
    OR?: PasswordResetScalarWhereWithAggregatesInput[];
    NOT?:
      PasswordResetScalarWhereWithAggregatesInput | PasswordResetScalarWhereWithAggregatesInput[];
    id?: StringWithAggregatesFilter<"PasswordReset"> | string;
    email?: StringWithAggregatesFilter<"PasswordReset"> | string;
    token?: StringWithAggregatesFilter<"PasswordReset"> | string;
    expires?: DateTimeWithAggregatesFilter<"PasswordReset"> | Date | string;
    created_at?: DateTimeWithAggregatesFilter<"PasswordReset"> | Date | string;
  };

  export type JourneyWhereInput = {
    AND?: JourneyWhereInput | JourneyWhereInput[];
    OR?: JourneyWhereInput[];
    NOT?: JourneyWhereInput | JourneyWhereInput[];
    id?: StringFilter<"Journey"> | string;
    user_id?: StringFilter<"Journey"> | string;
    from_name?: StringFilter<"Journey"> | string;
    to_name?: StringFilter<"Journey"> | string;
    duration?: IntFilter<"Journey"> | number;
    distance?: FloatFilter<"Journey"> | number;
    risk_level?: StringFilter<"Journey"> | string;
    status?: StringFilter<"Journey"> | string;
    created_at?: DateTimeFilter<"Journey"> | Date | string;
    user?: XOR<UserScalarRelationFilter, UserWhereInput>;
  };

  export type JourneyOrderByWithRelationInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    from_name?: SortOrder;
    to_name?: SortOrder;
    duration?: SortOrder;
    distance?: SortOrder;
    risk_level?: SortOrder;
    status?: SortOrder;
    created_at?: SortOrder;
    user?: UserOrderByWithRelationInput;
  };

  export type JourneyWhereUniqueInput = Prisma.AtLeast<
    {
      id?: string;
      AND?: JourneyWhereInput | JourneyWhereInput[];
      OR?: JourneyWhereInput[];
      NOT?: JourneyWhereInput | JourneyWhereInput[];
      user_id?: StringFilter<"Journey"> | string;
      from_name?: StringFilter<"Journey"> | string;
      to_name?: StringFilter<"Journey"> | string;
      duration?: IntFilter<"Journey"> | number;
      distance?: FloatFilter<"Journey"> | number;
      risk_level?: StringFilter<"Journey"> | string;
      status?: StringFilter<"Journey"> | string;
      created_at?: DateTimeFilter<"Journey"> | Date | string;
      user?: XOR<UserScalarRelationFilter, UserWhereInput>;
    },
    "id"
  >;

  export type JourneyOrderByWithAggregationInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    from_name?: SortOrder;
    to_name?: SortOrder;
    duration?: SortOrder;
    distance?: SortOrder;
    risk_level?: SortOrder;
    status?: SortOrder;
    created_at?: SortOrder;
    _count?: JourneyCountOrderByAggregateInput;
    _avg?: JourneyAvgOrderByAggregateInput;
    _max?: JourneyMaxOrderByAggregateInput;
    _min?: JourneyMinOrderByAggregateInput;
    _sum?: JourneySumOrderByAggregateInput;
  };

  export type JourneyScalarWhereWithAggregatesInput = {
    AND?: JourneyScalarWhereWithAggregatesInput | JourneyScalarWhereWithAggregatesInput[];
    OR?: JourneyScalarWhereWithAggregatesInput[];
    NOT?: JourneyScalarWhereWithAggregatesInput | JourneyScalarWhereWithAggregatesInput[];
    id?: StringWithAggregatesFilter<"Journey"> | string;
    user_id?: StringWithAggregatesFilter<"Journey"> | string;
    from_name?: StringWithAggregatesFilter<"Journey"> | string;
    to_name?: StringWithAggregatesFilter<"Journey"> | string;
    duration?: IntWithAggregatesFilter<"Journey"> | number;
    distance?: FloatWithAggregatesFilter<"Journey"> | number;
    risk_level?: StringWithAggregatesFilter<"Journey"> | string;
    status?: StringWithAggregatesFilter<"Journey"> | string;
    created_at?: DateTimeWithAggregatesFilter<"Journey"> | Date | string;
  };

  export type ReportWhereInput = {
    AND?: ReportWhereInput | ReportWhereInput[];
    OR?: ReportWhereInput[];
    NOT?: ReportWhereInput | ReportWhereInput[];
    id?: StringFilter<"Report"> | string;
    user_id?: StringFilter<"Report"> | string;
    title?: StringFilter<"Report"> | string;
    location?: StringFilter<"Report"> | string;
    time_ago?: StringFilter<"Report"> | string;
    distance_away?: StringFilter<"Report"> | string;
    risk_level?: StringFilter<"Report"> | string;
    created_at?: DateTimeFilter<"Report"> | Date | string;
    user?: XOR<UserScalarRelationFilter, UserWhereInput>;
  };

  export type ReportOrderByWithRelationInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    title?: SortOrder;
    location?: SortOrder;
    time_ago?: SortOrder;
    distance_away?: SortOrder;
    risk_level?: SortOrder;
    created_at?: SortOrder;
    user?: UserOrderByWithRelationInput;
  };

  export type ReportWhereUniqueInput = Prisma.AtLeast<
    {
      id?: string;
      AND?: ReportWhereInput | ReportWhereInput[];
      OR?: ReportWhereInput[];
      NOT?: ReportWhereInput | ReportWhereInput[];
      user_id?: StringFilter<"Report"> | string;
      title?: StringFilter<"Report"> | string;
      location?: StringFilter<"Report"> | string;
      time_ago?: StringFilter<"Report"> | string;
      distance_away?: StringFilter<"Report"> | string;
      risk_level?: StringFilter<"Report"> | string;
      created_at?: DateTimeFilter<"Report"> | Date | string;
      user?: XOR<UserScalarRelationFilter, UserWhereInput>;
    },
    "id"
  >;

  export type ReportOrderByWithAggregationInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    title?: SortOrder;
    location?: SortOrder;
    time_ago?: SortOrder;
    distance_away?: SortOrder;
    risk_level?: SortOrder;
    created_at?: SortOrder;
    _count?: ReportCountOrderByAggregateInput;
    _max?: ReportMaxOrderByAggregateInput;
    _min?: ReportMinOrderByAggregateInput;
  };

  export type ReportScalarWhereWithAggregatesInput = {
    AND?: ReportScalarWhereWithAggregatesInput | ReportScalarWhereWithAggregatesInput[];
    OR?: ReportScalarWhereWithAggregatesInput[];
    NOT?: ReportScalarWhereWithAggregatesInput | ReportScalarWhereWithAggregatesInput[];
    id?: StringWithAggregatesFilter<"Report"> | string;
    user_id?: StringWithAggregatesFilter<"Report"> | string;
    title?: StringWithAggregatesFilter<"Report"> | string;
    location?: StringWithAggregatesFilter<"Report"> | string;
    time_ago?: StringWithAggregatesFilter<"Report"> | string;
    distance_away?: StringWithAggregatesFilter<"Report"> | string;
    risk_level?: StringWithAggregatesFilter<"Report"> | string;
    created_at?: DateTimeWithAggregatesFilter<"Report"> | Date | string;
  };

  export type NotificationWhereInput = {
    AND?: NotificationWhereInput | NotificationWhereInput[];
    OR?: NotificationWhereInput[];
    NOT?: NotificationWhereInput | NotificationWhereInput[];
    id?: StringFilter<"Notification"> | string;
    user_id?: StringFilter<"Notification"> | string;
    title?: StringFilter<"Notification"> | string;
    message?: StringFilter<"Notification"> | string;
    read?: BoolFilter<"Notification"> | boolean;
    created_at?: DateTimeFilter<"Notification"> | Date | string;
    user?: XOR<UserScalarRelationFilter, UserWhereInput>;
  };

  export type NotificationOrderByWithRelationInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    title?: SortOrder;
    message?: SortOrder;
    read?: SortOrder;
    created_at?: SortOrder;
    user?: UserOrderByWithRelationInput;
  };

  export type NotificationWhereUniqueInput = Prisma.AtLeast<
    {
      id?: string;
      AND?: NotificationWhereInput | NotificationWhereInput[];
      OR?: NotificationWhereInput[];
      NOT?: NotificationWhereInput | NotificationWhereInput[];
      user_id?: StringFilter<"Notification"> | string;
      title?: StringFilter<"Notification"> | string;
      message?: StringFilter<"Notification"> | string;
      read?: BoolFilter<"Notification"> | boolean;
      created_at?: DateTimeFilter<"Notification"> | Date | string;
      user?: XOR<UserScalarRelationFilter, UserWhereInput>;
    },
    "id"
  >;

  export type NotificationOrderByWithAggregationInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    title?: SortOrder;
    message?: SortOrder;
    read?: SortOrder;
    created_at?: SortOrder;
    _count?: NotificationCountOrderByAggregateInput;
    _max?: NotificationMaxOrderByAggregateInput;
    _min?: NotificationMinOrderByAggregateInput;
  };

  export type NotificationScalarWhereWithAggregatesInput = {
    AND?: NotificationScalarWhereWithAggregatesInput | NotificationScalarWhereWithAggregatesInput[];
    OR?: NotificationScalarWhereWithAggregatesInput[];
    NOT?: NotificationScalarWhereWithAggregatesInput | NotificationScalarWhereWithAggregatesInput[];
    id?: StringWithAggregatesFilter<"Notification"> | string;
    user_id?: StringWithAggregatesFilter<"Notification"> | string;
    title?: StringWithAggregatesFilter<"Notification"> | string;
    message?: StringWithAggregatesFilter<"Notification"> | string;
    read?: BoolWithAggregatesFilter<"Notification"> | boolean;
    created_at?: DateTimeWithAggregatesFilter<"Notification"> | Date | string;
  };

  export type UserPreferenceWhereInput = {
    AND?: UserPreferenceWhereInput | UserPreferenceWhereInput[];
    OR?: UserPreferenceWhereInput[];
    NOT?: UserPreferenceWhereInput | UserPreferenceWhereInput[];
    id?: StringFilter<"UserPreference"> | string;
    user_id?: StringFilter<"UserPreference"> | string;
    risk_alerts?: BoolFilter<"UserPreference"> | boolean;
    silent_guardian?: BoolFilter<"UserPreference"> | boolean;
    location_sharing?: BoolFilter<"UserPreference"> | boolean;
    user?: XOR<UserScalarRelationFilter, UserWhereInput>;
  };

  export type UserPreferenceOrderByWithRelationInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    risk_alerts?: SortOrder;
    silent_guardian?: SortOrder;
    location_sharing?: SortOrder;
    user?: UserOrderByWithRelationInput;
  };

  export type UserPreferenceWhereUniqueInput = Prisma.AtLeast<
    {
      id?: string;
      user_id?: string;
      AND?: UserPreferenceWhereInput | UserPreferenceWhereInput[];
      OR?: UserPreferenceWhereInput[];
      NOT?: UserPreferenceWhereInput | UserPreferenceWhereInput[];
      risk_alerts?: BoolFilter<"UserPreference"> | boolean;
      silent_guardian?: BoolFilter<"UserPreference"> | boolean;
      location_sharing?: BoolFilter<"UserPreference"> | boolean;
      user?: XOR<UserScalarRelationFilter, UserWhereInput>;
    },
    "id" | "user_id"
  >;

  export type UserPreferenceOrderByWithAggregationInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    risk_alerts?: SortOrder;
    silent_guardian?: SortOrder;
    location_sharing?: SortOrder;
    _count?: UserPreferenceCountOrderByAggregateInput;
    _max?: UserPreferenceMaxOrderByAggregateInput;
    _min?: UserPreferenceMinOrderByAggregateInput;
  };

  export type UserPreferenceScalarWhereWithAggregatesInput = {
    AND?:
      UserPreferenceScalarWhereWithAggregatesInput | UserPreferenceScalarWhereWithAggregatesInput[];
    OR?: UserPreferenceScalarWhereWithAggregatesInput[];
    NOT?:
      UserPreferenceScalarWhereWithAggregatesInput | UserPreferenceScalarWhereWithAggregatesInput[];
    id?: StringWithAggregatesFilter<"UserPreference"> | string;
    user_id?: StringWithAggregatesFilter<"UserPreference"> | string;
    risk_alerts?: BoolWithAggregatesFilter<"UserPreference"> | boolean;
    silent_guardian?: BoolWithAggregatesFilter<"UserPreference"> | boolean;
    location_sharing?: BoolWithAggregatesFilter<"UserPreference"> | boolean;
  };

  export type RideVerificationWhereInput = {
    AND?: RideVerificationWhereInput | RideVerificationWhereInput[];
    OR?: RideVerificationWhereInput[];
    NOT?: RideVerificationWhereInput | RideVerificationWhereInput[];
    id?: StringFilter<"RideVerification"> | string;
    user_id?: StringFilter<"RideVerification"> | string;
    vehicle_number?: StringFilter<"RideVerification"> | string;
    driver_name?: StringFilter<"RideVerification"> | string;
    ride_provider?: StringFilter<"RideVerification"> | string;
    verification_status?: StringFilter<"RideVerification"> | string;
    safety_score?: IntFilter<"RideVerification"> | number;
    verification_time?: DateTimeFilter<"RideVerification"> | Date | string;
    pickup_location?: StringNullableFilter<"RideVerification"> | string | null;
    destination?: StringNullableFilter<"RideVerification"> | string | null;
    created_at?: DateTimeFilter<"RideVerification"> | Date | string;
    user?: XOR<UserScalarRelationFilter, UserWhereInput>;
  };

  export type RideVerificationOrderByWithRelationInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    vehicle_number?: SortOrder;
    driver_name?: SortOrder;
    ride_provider?: SortOrder;
    verification_status?: SortOrder;
    safety_score?: SortOrder;
    verification_time?: SortOrder;
    pickup_location?: SortOrderInput | SortOrder;
    destination?: SortOrderInput | SortOrder;
    created_at?: SortOrder;
    user?: UserOrderByWithRelationInput;
  };

  export type RideVerificationWhereUniqueInput = Prisma.AtLeast<
    {
      id?: string;
      AND?: RideVerificationWhereInput | RideVerificationWhereInput[];
      OR?: RideVerificationWhereInput[];
      NOT?: RideVerificationWhereInput | RideVerificationWhereInput[];
      user_id?: StringFilter<"RideVerification"> | string;
      vehicle_number?: StringFilter<"RideVerification"> | string;
      driver_name?: StringFilter<"RideVerification"> | string;
      ride_provider?: StringFilter<"RideVerification"> | string;
      verification_status?: StringFilter<"RideVerification"> | string;
      safety_score?: IntFilter<"RideVerification"> | number;
      verification_time?: DateTimeFilter<"RideVerification"> | Date | string;
      pickup_location?: StringNullableFilter<"RideVerification"> | string | null;
      destination?: StringNullableFilter<"RideVerification"> | string | null;
      created_at?: DateTimeFilter<"RideVerification"> | Date | string;
      user?: XOR<UserScalarRelationFilter, UserWhereInput>;
    },
    "id"
  >;

  export type RideVerificationOrderByWithAggregationInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    vehicle_number?: SortOrder;
    driver_name?: SortOrder;
    ride_provider?: SortOrder;
    verification_status?: SortOrder;
    safety_score?: SortOrder;
    verification_time?: SortOrder;
    pickup_location?: SortOrderInput | SortOrder;
    destination?: SortOrderInput | SortOrder;
    created_at?: SortOrder;
    _count?: RideVerificationCountOrderByAggregateInput;
    _avg?: RideVerificationAvgOrderByAggregateInput;
    _max?: RideVerificationMaxOrderByAggregateInput;
    _min?: RideVerificationMinOrderByAggregateInput;
    _sum?: RideVerificationSumOrderByAggregateInput;
  };

  export type RideVerificationScalarWhereWithAggregatesInput = {
    AND?:
      | RideVerificationScalarWhereWithAggregatesInput
      | RideVerificationScalarWhereWithAggregatesInput[];
    OR?: RideVerificationScalarWhereWithAggregatesInput[];
    NOT?:
      | RideVerificationScalarWhereWithAggregatesInput
      | RideVerificationScalarWhereWithAggregatesInput[];
    id?: StringWithAggregatesFilter<"RideVerification"> | string;
    user_id?: StringWithAggregatesFilter<"RideVerification"> | string;
    vehicle_number?: StringWithAggregatesFilter<"RideVerification"> | string;
    driver_name?: StringWithAggregatesFilter<"RideVerification"> | string;
    ride_provider?: StringWithAggregatesFilter<"RideVerification"> | string;
    verification_status?: StringWithAggregatesFilter<"RideVerification"> | string;
    safety_score?: IntWithAggregatesFilter<"RideVerification"> | number;
    verification_time?: DateTimeWithAggregatesFilter<"RideVerification"> | Date | string;
    pickup_location?: StringNullableWithAggregatesFilter<"RideVerification"> | string | null;
    destination?: StringNullableWithAggregatesFilter<"RideVerification"> | string | null;
    created_at?: DateTimeWithAggregatesFilter<"RideVerification"> | Date | string;
  };

  export type UserCreateInput = {
    id?: string;
    full_name: string;
    email: string;
    phone: string;
    password_hash: string;
    emergency_contact_name?: string | null;
    emergency_contact_number?: string | null;
    profile_image?: string | null;
    safety_score?: number;
    created_at?: Date | string;
    updated_at?: Date | string;
    username?: string | null;
    dob?: string | null;
    gender?: string | null;
    address_location?: string | null;
    address_city?: string | null;
    address_state?: string | null;
    address_country?: string | null;
    address_pincode?: string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: string | null;
    medical_allergies?: string | null;
    medical_conditions?: string | null;
    medical_notes?: string | null;
    notif_journey_alerts?: boolean;
    notif_emergency_notifs?: boolean;
    notif_community_updates?: boolean;
    notif_email_notifications?: boolean;
    notif_sms_alerts?: boolean;
    notif_push_notifications?: boolean;
    priv_location_sharing?: boolean;
    priv_trusted_contacts?: boolean;
    priv_journey_history?: boolean;
    priv_anonymous_reports?: boolean;
    priv_profile_visibility?: boolean;
    membership?: string;
    last_password_change?: Date | string | null;
    login_histories?: LoginHistoryCreateNestedManyWithoutUserInput;
    journeys?: JourneyCreateNestedManyWithoutUserInput;
    reports?: ReportCreateNestedManyWithoutUserInput;
    notifications?: NotificationCreateNestedManyWithoutUserInput;
    preferences?: UserPreferenceCreateNestedOneWithoutUserInput;
    ride_verifications?: RideVerificationCreateNestedManyWithoutUserInput;
  };

  export type UserUncheckedCreateInput = {
    id?: string;
    full_name: string;
    email: string;
    phone: string;
    password_hash: string;
    emergency_contact_name?: string | null;
    emergency_contact_number?: string | null;
    profile_image?: string | null;
    safety_score?: number;
    created_at?: Date | string;
    updated_at?: Date | string;
    username?: string | null;
    dob?: string | null;
    gender?: string | null;
    address_location?: string | null;
    address_city?: string | null;
    address_state?: string | null;
    address_country?: string | null;
    address_pincode?: string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: string | null;
    medical_allergies?: string | null;
    medical_conditions?: string | null;
    medical_notes?: string | null;
    notif_journey_alerts?: boolean;
    notif_emergency_notifs?: boolean;
    notif_community_updates?: boolean;
    notif_email_notifications?: boolean;
    notif_sms_alerts?: boolean;
    notif_push_notifications?: boolean;
    priv_location_sharing?: boolean;
    priv_trusted_contacts?: boolean;
    priv_journey_history?: boolean;
    priv_anonymous_reports?: boolean;
    priv_profile_visibility?: boolean;
    membership?: string;
    last_password_change?: Date | string | null;
    login_histories?: LoginHistoryUncheckedCreateNestedManyWithoutUserInput;
    journeys?: JourneyUncheckedCreateNestedManyWithoutUserInput;
    reports?: ReportUncheckedCreateNestedManyWithoutUserInput;
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput;
    preferences?: UserPreferenceUncheckedCreateNestedOneWithoutUserInput;
    ride_verifications?: RideVerificationUncheckedCreateNestedManyWithoutUserInput;
  };

  export type UserUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    full_name?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    phone?: StringFieldUpdateOperationsInput | string;
    password_hash?: StringFieldUpdateOperationsInput | string;
    emergency_contact_name?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contact_number?: NullableStringFieldUpdateOperationsInput | string | null;
    profile_image?: NullableStringFieldUpdateOperationsInput | string | null;
    safety_score?: IntFieldUpdateOperationsInput | number;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    username?: NullableStringFieldUpdateOperationsInput | string | null;
    dob?: NullableStringFieldUpdateOperationsInput | string | null;
    gender?: NullableStringFieldUpdateOperationsInput | string | null;
    address_location?: NullableStringFieldUpdateOperationsInput | string | null;
    address_city?: NullableStringFieldUpdateOperationsInput | string | null;
    address_state?: NullableStringFieldUpdateOperationsInput | string | null;
    address_country?: NullableStringFieldUpdateOperationsInput | string | null;
    address_pincode?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_allergies?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_conditions?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_notes?: NullableStringFieldUpdateOperationsInput | string | null;
    notif_journey_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_emergency_notifs?: BoolFieldUpdateOperationsInput | boolean;
    notif_community_updates?: BoolFieldUpdateOperationsInput | boolean;
    notif_email_notifications?: BoolFieldUpdateOperationsInput | boolean;
    notif_sms_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_push_notifications?: BoolFieldUpdateOperationsInput | boolean;
    priv_location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    priv_trusted_contacts?: BoolFieldUpdateOperationsInput | boolean;
    priv_journey_history?: BoolFieldUpdateOperationsInput | boolean;
    priv_anonymous_reports?: BoolFieldUpdateOperationsInput | boolean;
    priv_profile_visibility?: BoolFieldUpdateOperationsInput | boolean;
    membership?: StringFieldUpdateOperationsInput | string;
    last_password_change?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    login_histories?: LoginHistoryUpdateManyWithoutUserNestedInput;
    journeys?: JourneyUpdateManyWithoutUserNestedInput;
    reports?: ReportUpdateManyWithoutUserNestedInput;
    notifications?: NotificationUpdateManyWithoutUserNestedInput;
    preferences?: UserPreferenceUpdateOneWithoutUserNestedInput;
    ride_verifications?: RideVerificationUpdateManyWithoutUserNestedInput;
  };

  export type UserUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    full_name?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    phone?: StringFieldUpdateOperationsInput | string;
    password_hash?: StringFieldUpdateOperationsInput | string;
    emergency_contact_name?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contact_number?: NullableStringFieldUpdateOperationsInput | string | null;
    profile_image?: NullableStringFieldUpdateOperationsInput | string | null;
    safety_score?: IntFieldUpdateOperationsInput | number;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    username?: NullableStringFieldUpdateOperationsInput | string | null;
    dob?: NullableStringFieldUpdateOperationsInput | string | null;
    gender?: NullableStringFieldUpdateOperationsInput | string | null;
    address_location?: NullableStringFieldUpdateOperationsInput | string | null;
    address_city?: NullableStringFieldUpdateOperationsInput | string | null;
    address_state?: NullableStringFieldUpdateOperationsInput | string | null;
    address_country?: NullableStringFieldUpdateOperationsInput | string | null;
    address_pincode?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_allergies?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_conditions?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_notes?: NullableStringFieldUpdateOperationsInput | string | null;
    notif_journey_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_emergency_notifs?: BoolFieldUpdateOperationsInput | boolean;
    notif_community_updates?: BoolFieldUpdateOperationsInput | boolean;
    notif_email_notifications?: BoolFieldUpdateOperationsInput | boolean;
    notif_sms_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_push_notifications?: BoolFieldUpdateOperationsInput | boolean;
    priv_location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    priv_trusted_contacts?: BoolFieldUpdateOperationsInput | boolean;
    priv_journey_history?: BoolFieldUpdateOperationsInput | boolean;
    priv_anonymous_reports?: BoolFieldUpdateOperationsInput | boolean;
    priv_profile_visibility?: BoolFieldUpdateOperationsInput | boolean;
    membership?: StringFieldUpdateOperationsInput | string;
    last_password_change?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    login_histories?: LoginHistoryUncheckedUpdateManyWithoutUserNestedInput;
    journeys?: JourneyUncheckedUpdateManyWithoutUserNestedInput;
    reports?: ReportUncheckedUpdateManyWithoutUserNestedInput;
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput;
    preferences?: UserPreferenceUncheckedUpdateOneWithoutUserNestedInput;
    ride_verifications?: RideVerificationUncheckedUpdateManyWithoutUserNestedInput;
  };

  export type UserCreateManyInput = {
    id?: string;
    full_name: string;
    email: string;
    phone: string;
    password_hash: string;
    emergency_contact_name?: string | null;
    emergency_contact_number?: string | null;
    profile_image?: string | null;
    safety_score?: number;
    created_at?: Date | string;
    updated_at?: Date | string;
    username?: string | null;
    dob?: string | null;
    gender?: string | null;
    address_location?: string | null;
    address_city?: string | null;
    address_state?: string | null;
    address_country?: string | null;
    address_pincode?: string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: string | null;
    medical_allergies?: string | null;
    medical_conditions?: string | null;
    medical_notes?: string | null;
    notif_journey_alerts?: boolean;
    notif_emergency_notifs?: boolean;
    notif_community_updates?: boolean;
    notif_email_notifications?: boolean;
    notif_sms_alerts?: boolean;
    notif_push_notifications?: boolean;
    priv_location_sharing?: boolean;
    priv_trusted_contacts?: boolean;
    priv_journey_history?: boolean;
    priv_anonymous_reports?: boolean;
    priv_profile_visibility?: boolean;
    membership?: string;
    last_password_change?: Date | string | null;
  };

  export type UserUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string;
    full_name?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    phone?: StringFieldUpdateOperationsInput | string;
    password_hash?: StringFieldUpdateOperationsInput | string;
    emergency_contact_name?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contact_number?: NullableStringFieldUpdateOperationsInput | string | null;
    profile_image?: NullableStringFieldUpdateOperationsInput | string | null;
    safety_score?: IntFieldUpdateOperationsInput | number;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    username?: NullableStringFieldUpdateOperationsInput | string | null;
    dob?: NullableStringFieldUpdateOperationsInput | string | null;
    gender?: NullableStringFieldUpdateOperationsInput | string | null;
    address_location?: NullableStringFieldUpdateOperationsInput | string | null;
    address_city?: NullableStringFieldUpdateOperationsInput | string | null;
    address_state?: NullableStringFieldUpdateOperationsInput | string | null;
    address_country?: NullableStringFieldUpdateOperationsInput | string | null;
    address_pincode?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_allergies?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_conditions?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_notes?: NullableStringFieldUpdateOperationsInput | string | null;
    notif_journey_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_emergency_notifs?: BoolFieldUpdateOperationsInput | boolean;
    notif_community_updates?: BoolFieldUpdateOperationsInput | boolean;
    notif_email_notifications?: BoolFieldUpdateOperationsInput | boolean;
    notif_sms_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_push_notifications?: BoolFieldUpdateOperationsInput | boolean;
    priv_location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    priv_trusted_contacts?: BoolFieldUpdateOperationsInput | boolean;
    priv_journey_history?: BoolFieldUpdateOperationsInput | boolean;
    priv_anonymous_reports?: BoolFieldUpdateOperationsInput | boolean;
    priv_profile_visibility?: BoolFieldUpdateOperationsInput | boolean;
    membership?: StringFieldUpdateOperationsInput | string;
    last_password_change?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
  };

  export type UserUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string;
    full_name?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    phone?: StringFieldUpdateOperationsInput | string;
    password_hash?: StringFieldUpdateOperationsInput | string;
    emergency_contact_name?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contact_number?: NullableStringFieldUpdateOperationsInput | string | null;
    profile_image?: NullableStringFieldUpdateOperationsInput | string | null;
    safety_score?: IntFieldUpdateOperationsInput | number;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    username?: NullableStringFieldUpdateOperationsInput | string | null;
    dob?: NullableStringFieldUpdateOperationsInput | string | null;
    gender?: NullableStringFieldUpdateOperationsInput | string | null;
    address_location?: NullableStringFieldUpdateOperationsInput | string | null;
    address_city?: NullableStringFieldUpdateOperationsInput | string | null;
    address_state?: NullableStringFieldUpdateOperationsInput | string | null;
    address_country?: NullableStringFieldUpdateOperationsInput | string | null;
    address_pincode?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_allergies?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_conditions?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_notes?: NullableStringFieldUpdateOperationsInput | string | null;
    notif_journey_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_emergency_notifs?: BoolFieldUpdateOperationsInput | boolean;
    notif_community_updates?: BoolFieldUpdateOperationsInput | boolean;
    notif_email_notifications?: BoolFieldUpdateOperationsInput | boolean;
    notif_sms_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_push_notifications?: BoolFieldUpdateOperationsInput | boolean;
    priv_location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    priv_trusted_contacts?: BoolFieldUpdateOperationsInput | boolean;
    priv_journey_history?: BoolFieldUpdateOperationsInput | boolean;
    priv_anonymous_reports?: BoolFieldUpdateOperationsInput | boolean;
    priv_profile_visibility?: BoolFieldUpdateOperationsInput | boolean;
    membership?: StringFieldUpdateOperationsInput | string;
    last_password_change?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
  };

  export type SessionCreateInput = {
    id?: string;
    user_id: string;
    token: string;
    expires: Date | string;
    created_at?: Date | string;
  };

  export type SessionUncheckedCreateInput = {
    id?: string;
    user_id: string;
    token: string;
    expires: Date | string;
    created_at?: Date | string;
  };

  export type SessionUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    user_id?: StringFieldUpdateOperationsInput | string;
    token?: StringFieldUpdateOperationsInput | string;
    expires?: DateTimeFieldUpdateOperationsInput | Date | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type SessionUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    user_id?: StringFieldUpdateOperationsInput | string;
    token?: StringFieldUpdateOperationsInput | string;
    expires?: DateTimeFieldUpdateOperationsInput | Date | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type SessionCreateManyInput = {
    id?: string;
    user_id: string;
    token: string;
    expires: Date | string;
    created_at?: Date | string;
  };

  export type SessionUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string;
    user_id?: StringFieldUpdateOperationsInput | string;
    token?: StringFieldUpdateOperationsInput | string;
    expires?: DateTimeFieldUpdateOperationsInput | Date | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type SessionUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string;
    user_id?: StringFieldUpdateOperationsInput | string;
    token?: StringFieldUpdateOperationsInput | string;
    expires?: DateTimeFieldUpdateOperationsInput | Date | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type LoginHistoryCreateInput = {
    id?: string;
    ip_address?: string | null;
    device?: string | null;
    browser?: string | null;
    location?: string | null;
    login_time?: Date | string;
    user: UserCreateNestedOneWithoutLogin_historiesInput;
  };

  export type LoginHistoryUncheckedCreateInput = {
    id?: string;
    user_id: string;
    ip_address?: string | null;
    device?: string | null;
    browser?: string | null;
    location?: string | null;
    login_time?: Date | string;
  };

  export type LoginHistoryUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    ip_address?: NullableStringFieldUpdateOperationsInput | string | null;
    device?: NullableStringFieldUpdateOperationsInput | string | null;
    browser?: NullableStringFieldUpdateOperationsInput | string | null;
    location?: NullableStringFieldUpdateOperationsInput | string | null;
    login_time?: DateTimeFieldUpdateOperationsInput | Date | string;
    user?: UserUpdateOneRequiredWithoutLogin_historiesNestedInput;
  };

  export type LoginHistoryUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    user_id?: StringFieldUpdateOperationsInput | string;
    ip_address?: NullableStringFieldUpdateOperationsInput | string | null;
    device?: NullableStringFieldUpdateOperationsInput | string | null;
    browser?: NullableStringFieldUpdateOperationsInput | string | null;
    location?: NullableStringFieldUpdateOperationsInput | string | null;
    login_time?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type LoginHistoryCreateManyInput = {
    id?: string;
    user_id: string;
    ip_address?: string | null;
    device?: string | null;
    browser?: string | null;
    location?: string | null;
    login_time?: Date | string;
  };

  export type LoginHistoryUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string;
    ip_address?: NullableStringFieldUpdateOperationsInput | string | null;
    device?: NullableStringFieldUpdateOperationsInput | string | null;
    browser?: NullableStringFieldUpdateOperationsInput | string | null;
    location?: NullableStringFieldUpdateOperationsInput | string | null;
    login_time?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type LoginHistoryUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string;
    user_id?: StringFieldUpdateOperationsInput | string;
    ip_address?: NullableStringFieldUpdateOperationsInput | string | null;
    device?: NullableStringFieldUpdateOperationsInput | string | null;
    browser?: NullableStringFieldUpdateOperationsInput | string | null;
    location?: NullableStringFieldUpdateOperationsInput | string | null;
    login_time?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type PasswordResetCreateInput = {
    id?: string;
    email: string;
    token: string;
    expires: Date | string;
    created_at?: Date | string;
  };

  export type PasswordResetUncheckedCreateInput = {
    id?: string;
    email: string;
    token: string;
    expires: Date | string;
    created_at?: Date | string;
  };

  export type PasswordResetUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    token?: StringFieldUpdateOperationsInput | string;
    expires?: DateTimeFieldUpdateOperationsInput | Date | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type PasswordResetUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    token?: StringFieldUpdateOperationsInput | string;
    expires?: DateTimeFieldUpdateOperationsInput | Date | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type PasswordResetCreateManyInput = {
    id?: string;
    email: string;
    token: string;
    expires: Date | string;
    created_at?: Date | string;
  };

  export type PasswordResetUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    token?: StringFieldUpdateOperationsInput | string;
    expires?: DateTimeFieldUpdateOperationsInput | Date | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type PasswordResetUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    token?: StringFieldUpdateOperationsInput | string;
    expires?: DateTimeFieldUpdateOperationsInput | Date | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type JourneyCreateInput = {
    id?: string;
    from_name: string;
    to_name: string;
    duration: number;
    distance: number;
    risk_level: string;
    status: string;
    created_at?: Date | string;
    user: UserCreateNestedOneWithoutJourneysInput;
  };

  export type JourneyUncheckedCreateInput = {
    id?: string;
    user_id: string;
    from_name: string;
    to_name: string;
    duration: number;
    distance: number;
    risk_level: string;
    status: string;
    created_at?: Date | string;
  };

  export type JourneyUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    from_name?: StringFieldUpdateOperationsInput | string;
    to_name?: StringFieldUpdateOperationsInput | string;
    duration?: IntFieldUpdateOperationsInput | number;
    distance?: FloatFieldUpdateOperationsInput | number;
    risk_level?: StringFieldUpdateOperationsInput | string;
    status?: StringFieldUpdateOperationsInput | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    user?: UserUpdateOneRequiredWithoutJourneysNestedInput;
  };

  export type JourneyUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    user_id?: StringFieldUpdateOperationsInput | string;
    from_name?: StringFieldUpdateOperationsInput | string;
    to_name?: StringFieldUpdateOperationsInput | string;
    duration?: IntFieldUpdateOperationsInput | number;
    distance?: FloatFieldUpdateOperationsInput | number;
    risk_level?: StringFieldUpdateOperationsInput | string;
    status?: StringFieldUpdateOperationsInput | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type JourneyCreateManyInput = {
    id?: string;
    user_id: string;
    from_name: string;
    to_name: string;
    duration: number;
    distance: number;
    risk_level: string;
    status: string;
    created_at?: Date | string;
  };

  export type JourneyUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string;
    from_name?: StringFieldUpdateOperationsInput | string;
    to_name?: StringFieldUpdateOperationsInput | string;
    duration?: IntFieldUpdateOperationsInput | number;
    distance?: FloatFieldUpdateOperationsInput | number;
    risk_level?: StringFieldUpdateOperationsInput | string;
    status?: StringFieldUpdateOperationsInput | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type JourneyUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string;
    user_id?: StringFieldUpdateOperationsInput | string;
    from_name?: StringFieldUpdateOperationsInput | string;
    to_name?: StringFieldUpdateOperationsInput | string;
    duration?: IntFieldUpdateOperationsInput | number;
    distance?: FloatFieldUpdateOperationsInput | number;
    risk_level?: StringFieldUpdateOperationsInput | string;
    status?: StringFieldUpdateOperationsInput | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type ReportCreateInput = {
    id?: string;
    title: string;
    location: string;
    time_ago: string;
    distance_away: string;
    risk_level: string;
    created_at?: Date | string;
    user: UserCreateNestedOneWithoutReportsInput;
  };

  export type ReportUncheckedCreateInput = {
    id?: string;
    user_id: string;
    title: string;
    location: string;
    time_ago: string;
    distance_away: string;
    risk_level: string;
    created_at?: Date | string;
  };

  export type ReportUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    title?: StringFieldUpdateOperationsInput | string;
    location?: StringFieldUpdateOperationsInput | string;
    time_ago?: StringFieldUpdateOperationsInput | string;
    distance_away?: StringFieldUpdateOperationsInput | string;
    risk_level?: StringFieldUpdateOperationsInput | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    user?: UserUpdateOneRequiredWithoutReportsNestedInput;
  };

  export type ReportUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    user_id?: StringFieldUpdateOperationsInput | string;
    title?: StringFieldUpdateOperationsInput | string;
    location?: StringFieldUpdateOperationsInput | string;
    time_ago?: StringFieldUpdateOperationsInput | string;
    distance_away?: StringFieldUpdateOperationsInput | string;
    risk_level?: StringFieldUpdateOperationsInput | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type ReportCreateManyInput = {
    id?: string;
    user_id: string;
    title: string;
    location: string;
    time_ago: string;
    distance_away: string;
    risk_level: string;
    created_at?: Date | string;
  };

  export type ReportUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string;
    title?: StringFieldUpdateOperationsInput | string;
    location?: StringFieldUpdateOperationsInput | string;
    time_ago?: StringFieldUpdateOperationsInput | string;
    distance_away?: StringFieldUpdateOperationsInput | string;
    risk_level?: StringFieldUpdateOperationsInput | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type ReportUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string;
    user_id?: StringFieldUpdateOperationsInput | string;
    title?: StringFieldUpdateOperationsInput | string;
    location?: StringFieldUpdateOperationsInput | string;
    time_ago?: StringFieldUpdateOperationsInput | string;
    distance_away?: StringFieldUpdateOperationsInput | string;
    risk_level?: StringFieldUpdateOperationsInput | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type NotificationCreateInput = {
    id?: string;
    title: string;
    message: string;
    read?: boolean;
    created_at?: Date | string;
    user: UserCreateNestedOneWithoutNotificationsInput;
  };

  export type NotificationUncheckedCreateInput = {
    id?: string;
    user_id: string;
    title: string;
    message: string;
    read?: boolean;
    created_at?: Date | string;
  };

  export type NotificationUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    title?: StringFieldUpdateOperationsInput | string;
    message?: StringFieldUpdateOperationsInput | string;
    read?: BoolFieldUpdateOperationsInput | boolean;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    user?: UserUpdateOneRequiredWithoutNotificationsNestedInput;
  };

  export type NotificationUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    user_id?: StringFieldUpdateOperationsInput | string;
    title?: StringFieldUpdateOperationsInput | string;
    message?: StringFieldUpdateOperationsInput | string;
    read?: BoolFieldUpdateOperationsInput | boolean;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type NotificationCreateManyInput = {
    id?: string;
    user_id: string;
    title: string;
    message: string;
    read?: boolean;
    created_at?: Date | string;
  };

  export type NotificationUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string;
    title?: StringFieldUpdateOperationsInput | string;
    message?: StringFieldUpdateOperationsInput | string;
    read?: BoolFieldUpdateOperationsInput | boolean;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type NotificationUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string;
    user_id?: StringFieldUpdateOperationsInput | string;
    title?: StringFieldUpdateOperationsInput | string;
    message?: StringFieldUpdateOperationsInput | string;
    read?: BoolFieldUpdateOperationsInput | boolean;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type UserPreferenceCreateInput = {
    id?: string;
    risk_alerts?: boolean;
    silent_guardian?: boolean;
    location_sharing?: boolean;
    user: UserCreateNestedOneWithoutPreferencesInput;
  };

  export type UserPreferenceUncheckedCreateInput = {
    id?: string;
    user_id: string;
    risk_alerts?: boolean;
    silent_guardian?: boolean;
    location_sharing?: boolean;
  };

  export type UserPreferenceUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    risk_alerts?: BoolFieldUpdateOperationsInput | boolean;
    silent_guardian?: BoolFieldUpdateOperationsInput | boolean;
    location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    user?: UserUpdateOneRequiredWithoutPreferencesNestedInput;
  };

  export type UserPreferenceUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    user_id?: StringFieldUpdateOperationsInput | string;
    risk_alerts?: BoolFieldUpdateOperationsInput | boolean;
    silent_guardian?: BoolFieldUpdateOperationsInput | boolean;
    location_sharing?: BoolFieldUpdateOperationsInput | boolean;
  };

  export type UserPreferenceCreateManyInput = {
    id?: string;
    user_id: string;
    risk_alerts?: boolean;
    silent_guardian?: boolean;
    location_sharing?: boolean;
  };

  export type UserPreferenceUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string;
    risk_alerts?: BoolFieldUpdateOperationsInput | boolean;
    silent_guardian?: BoolFieldUpdateOperationsInput | boolean;
    location_sharing?: BoolFieldUpdateOperationsInput | boolean;
  };

  export type UserPreferenceUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string;
    user_id?: StringFieldUpdateOperationsInput | string;
    risk_alerts?: BoolFieldUpdateOperationsInput | boolean;
    silent_guardian?: BoolFieldUpdateOperationsInput | boolean;
    location_sharing?: BoolFieldUpdateOperationsInput | boolean;
  };

  export type RideVerificationCreateInput = {
    id?: string;
    vehicle_number: string;
    driver_name: string;
    ride_provider: string;
    verification_status: string;
    safety_score: number;
    verification_time?: Date | string;
    pickup_location?: string | null;
    destination?: string | null;
    created_at?: Date | string;
    user: UserCreateNestedOneWithoutRide_verificationsInput;
  };

  export type RideVerificationUncheckedCreateInput = {
    id?: string;
    user_id: string;
    vehicle_number: string;
    driver_name: string;
    ride_provider: string;
    verification_status: string;
    safety_score: number;
    verification_time?: Date | string;
    pickup_location?: string | null;
    destination?: string | null;
    created_at?: Date | string;
  };

  export type RideVerificationUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    vehicle_number?: StringFieldUpdateOperationsInput | string;
    driver_name?: StringFieldUpdateOperationsInput | string;
    ride_provider?: StringFieldUpdateOperationsInput | string;
    verification_status?: StringFieldUpdateOperationsInput | string;
    safety_score?: IntFieldUpdateOperationsInput | number;
    verification_time?: DateTimeFieldUpdateOperationsInput | Date | string;
    pickup_location?: NullableStringFieldUpdateOperationsInput | string | null;
    destination?: NullableStringFieldUpdateOperationsInput | string | null;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    user?: UserUpdateOneRequiredWithoutRide_verificationsNestedInput;
  };

  export type RideVerificationUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string;
    user_id?: StringFieldUpdateOperationsInput | string;
    vehicle_number?: StringFieldUpdateOperationsInput | string;
    driver_name?: StringFieldUpdateOperationsInput | string;
    ride_provider?: StringFieldUpdateOperationsInput | string;
    verification_status?: StringFieldUpdateOperationsInput | string;
    safety_score?: IntFieldUpdateOperationsInput | number;
    verification_time?: DateTimeFieldUpdateOperationsInput | Date | string;
    pickup_location?: NullableStringFieldUpdateOperationsInput | string | null;
    destination?: NullableStringFieldUpdateOperationsInput | string | null;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type RideVerificationCreateManyInput = {
    id?: string;
    user_id: string;
    vehicle_number: string;
    driver_name: string;
    ride_provider: string;
    verification_status: string;
    safety_score: number;
    verification_time?: Date | string;
    pickup_location?: string | null;
    destination?: string | null;
    created_at?: Date | string;
  };

  export type RideVerificationUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string;
    vehicle_number?: StringFieldUpdateOperationsInput | string;
    driver_name?: StringFieldUpdateOperationsInput | string;
    ride_provider?: StringFieldUpdateOperationsInput | string;
    verification_status?: StringFieldUpdateOperationsInput | string;
    safety_score?: IntFieldUpdateOperationsInput | number;
    verification_time?: DateTimeFieldUpdateOperationsInput | Date | string;
    pickup_location?: NullableStringFieldUpdateOperationsInput | string | null;
    destination?: NullableStringFieldUpdateOperationsInput | string | null;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type RideVerificationUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string;
    user_id?: StringFieldUpdateOperationsInput | string;
    vehicle_number?: StringFieldUpdateOperationsInput | string;
    driver_name?: StringFieldUpdateOperationsInput | string;
    ride_provider?: StringFieldUpdateOperationsInput | string;
    verification_status?: StringFieldUpdateOperationsInput | string;
    safety_score?: IntFieldUpdateOperationsInput | number;
    verification_time?: DateTimeFieldUpdateOperationsInput | Date | string;
    pickup_location?: NullableStringFieldUpdateOperationsInput | string | null;
    destination?: NullableStringFieldUpdateOperationsInput | string | null;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type StringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>;
    in?: string[] | ListStringFieldRefInput<$PrismaModel>;
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>;
    lt?: string | StringFieldRefInput<$PrismaModel>;
    lte?: string | StringFieldRefInput<$PrismaModel>;
    gt?: string | StringFieldRefInput<$PrismaModel>;
    gte?: string | StringFieldRefInput<$PrismaModel>;
    contains?: string | StringFieldRefInput<$PrismaModel>;
    startsWith?: string | StringFieldRefInput<$PrismaModel>;
    endsWith?: string | StringFieldRefInput<$PrismaModel>;
    mode?: QueryMode;
    not?: NestedStringFilter<$PrismaModel> | string;
  };

  export type StringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null;
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null;
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null;
    lt?: string | StringFieldRefInput<$PrismaModel>;
    lte?: string | StringFieldRefInput<$PrismaModel>;
    gt?: string | StringFieldRefInput<$PrismaModel>;
    gte?: string | StringFieldRefInput<$PrismaModel>;
    contains?: string | StringFieldRefInput<$PrismaModel>;
    startsWith?: string | StringFieldRefInput<$PrismaModel>;
    endsWith?: string | StringFieldRefInput<$PrismaModel>;
    mode?: QueryMode;
    not?: NestedStringNullableFilter<$PrismaModel> | string | null;
  };

  export type IntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>;
    in?: number[] | ListIntFieldRefInput<$PrismaModel>;
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>;
    lt?: number | IntFieldRefInput<$PrismaModel>;
    lte?: number | IntFieldRefInput<$PrismaModel>;
    gt?: number | IntFieldRefInput<$PrismaModel>;
    gte?: number | IntFieldRefInput<$PrismaModel>;
    not?: NestedIntFilter<$PrismaModel> | number;
  };

  export type DateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>;
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>;
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string;
  };
  export type JsonNullableFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<
          Required<JsonNullableFilterBase<$PrismaModel>>,
          Exclude<keyof Required<JsonNullableFilterBase<$PrismaModel>>, "path">
        >,
        Required<JsonNullableFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonNullableFilterBase<$PrismaModel>>, "path">>;

  export type JsonNullableFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter;
    path?: string[];
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>;
    string_contains?: string | StringFieldRefInput<$PrismaModel>;
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>;
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>;
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null;
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null;
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null;
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>;
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>;
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>;
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>;
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter;
  };

  export type BoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>;
    not?: NestedBoolFilter<$PrismaModel> | boolean;
  };

  export type DateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null;
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null;
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null;
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null;
  };

  export type LoginHistoryListRelationFilter = {
    every?: LoginHistoryWhereInput;
    some?: LoginHistoryWhereInput;
    none?: LoginHistoryWhereInput;
  };

  export type JourneyListRelationFilter = {
    every?: JourneyWhereInput;
    some?: JourneyWhereInput;
    none?: JourneyWhereInput;
  };

  export type ReportListRelationFilter = {
    every?: ReportWhereInput;
    some?: ReportWhereInput;
    none?: ReportWhereInput;
  };

  export type NotificationListRelationFilter = {
    every?: NotificationWhereInput;
    some?: NotificationWhereInput;
    none?: NotificationWhereInput;
  };

  export type UserPreferenceNullableScalarRelationFilter = {
    is?: UserPreferenceWhereInput | null;
    isNot?: UserPreferenceWhereInput | null;
  };

  export type RideVerificationListRelationFilter = {
    every?: RideVerificationWhereInput;
    some?: RideVerificationWhereInput;
    none?: RideVerificationWhereInput;
  };

  export type SortOrderInput = {
    sort: SortOrder;
    nulls?: NullsOrder;
  };

  export type LoginHistoryOrderByRelationAggregateInput = {
    _count?: SortOrder;
  };

  export type JourneyOrderByRelationAggregateInput = {
    _count?: SortOrder;
  };

  export type ReportOrderByRelationAggregateInput = {
    _count?: SortOrder;
  };

  export type NotificationOrderByRelationAggregateInput = {
    _count?: SortOrder;
  };

  export type RideVerificationOrderByRelationAggregateInput = {
    _count?: SortOrder;
  };

  export type UserCountOrderByAggregateInput = {
    id?: SortOrder;
    full_name?: SortOrder;
    email?: SortOrder;
    phone?: SortOrder;
    password_hash?: SortOrder;
    emergency_contact_name?: SortOrder;
    emergency_contact_number?: SortOrder;
    profile_image?: SortOrder;
    safety_score?: SortOrder;
    created_at?: SortOrder;
    updated_at?: SortOrder;
    username?: SortOrder;
    dob?: SortOrder;
    gender?: SortOrder;
    address_location?: SortOrder;
    address_city?: SortOrder;
    address_state?: SortOrder;
    address_country?: SortOrder;
    address_pincode?: SortOrder;
    emergency_contacts?: SortOrder;
    medical_blood_group?: SortOrder;
    medical_allergies?: SortOrder;
    medical_conditions?: SortOrder;
    medical_notes?: SortOrder;
    notif_journey_alerts?: SortOrder;
    notif_emergency_notifs?: SortOrder;
    notif_community_updates?: SortOrder;
    notif_email_notifications?: SortOrder;
    notif_sms_alerts?: SortOrder;
    notif_push_notifications?: SortOrder;
    priv_location_sharing?: SortOrder;
    priv_trusted_contacts?: SortOrder;
    priv_journey_history?: SortOrder;
    priv_anonymous_reports?: SortOrder;
    priv_profile_visibility?: SortOrder;
    membership?: SortOrder;
    last_password_change?: SortOrder;
  };

  export type UserAvgOrderByAggregateInput = {
    safety_score?: SortOrder;
  };

  export type UserMaxOrderByAggregateInput = {
    id?: SortOrder;
    full_name?: SortOrder;
    email?: SortOrder;
    phone?: SortOrder;
    password_hash?: SortOrder;
    emergency_contact_name?: SortOrder;
    emergency_contact_number?: SortOrder;
    profile_image?: SortOrder;
    safety_score?: SortOrder;
    created_at?: SortOrder;
    updated_at?: SortOrder;
    username?: SortOrder;
    dob?: SortOrder;
    gender?: SortOrder;
    address_location?: SortOrder;
    address_city?: SortOrder;
    address_state?: SortOrder;
    address_country?: SortOrder;
    address_pincode?: SortOrder;
    medical_blood_group?: SortOrder;
    medical_allergies?: SortOrder;
    medical_conditions?: SortOrder;
    medical_notes?: SortOrder;
    notif_journey_alerts?: SortOrder;
    notif_emergency_notifs?: SortOrder;
    notif_community_updates?: SortOrder;
    notif_email_notifications?: SortOrder;
    notif_sms_alerts?: SortOrder;
    notif_push_notifications?: SortOrder;
    priv_location_sharing?: SortOrder;
    priv_trusted_contacts?: SortOrder;
    priv_journey_history?: SortOrder;
    priv_anonymous_reports?: SortOrder;
    priv_profile_visibility?: SortOrder;
    membership?: SortOrder;
    last_password_change?: SortOrder;
  };

  export type UserMinOrderByAggregateInput = {
    id?: SortOrder;
    full_name?: SortOrder;
    email?: SortOrder;
    phone?: SortOrder;
    password_hash?: SortOrder;
    emergency_contact_name?: SortOrder;
    emergency_contact_number?: SortOrder;
    profile_image?: SortOrder;
    safety_score?: SortOrder;
    created_at?: SortOrder;
    updated_at?: SortOrder;
    username?: SortOrder;
    dob?: SortOrder;
    gender?: SortOrder;
    address_location?: SortOrder;
    address_city?: SortOrder;
    address_state?: SortOrder;
    address_country?: SortOrder;
    address_pincode?: SortOrder;
    medical_blood_group?: SortOrder;
    medical_allergies?: SortOrder;
    medical_conditions?: SortOrder;
    medical_notes?: SortOrder;
    notif_journey_alerts?: SortOrder;
    notif_emergency_notifs?: SortOrder;
    notif_community_updates?: SortOrder;
    notif_email_notifications?: SortOrder;
    notif_sms_alerts?: SortOrder;
    notif_push_notifications?: SortOrder;
    priv_location_sharing?: SortOrder;
    priv_trusted_contacts?: SortOrder;
    priv_journey_history?: SortOrder;
    priv_anonymous_reports?: SortOrder;
    priv_profile_visibility?: SortOrder;
    membership?: SortOrder;
    last_password_change?: SortOrder;
  };

  export type UserSumOrderByAggregateInput = {
    safety_score?: SortOrder;
  };

  export type StringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>;
    in?: string[] | ListStringFieldRefInput<$PrismaModel>;
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>;
    lt?: string | StringFieldRefInput<$PrismaModel>;
    lte?: string | StringFieldRefInput<$PrismaModel>;
    gt?: string | StringFieldRefInput<$PrismaModel>;
    gte?: string | StringFieldRefInput<$PrismaModel>;
    contains?: string | StringFieldRefInput<$PrismaModel>;
    startsWith?: string | StringFieldRefInput<$PrismaModel>;
    endsWith?: string | StringFieldRefInput<$PrismaModel>;
    mode?: QueryMode;
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string;
    _count?: NestedIntFilter<$PrismaModel>;
    _min?: NestedStringFilter<$PrismaModel>;
    _max?: NestedStringFilter<$PrismaModel>;
  };

  export type StringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null;
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null;
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null;
    lt?: string | StringFieldRefInput<$PrismaModel>;
    lte?: string | StringFieldRefInput<$PrismaModel>;
    gt?: string | StringFieldRefInput<$PrismaModel>;
    gte?: string | StringFieldRefInput<$PrismaModel>;
    contains?: string | StringFieldRefInput<$PrismaModel>;
    startsWith?: string | StringFieldRefInput<$PrismaModel>;
    endsWith?: string | StringFieldRefInput<$PrismaModel>;
    mode?: QueryMode;
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null;
    _count?: NestedIntNullableFilter<$PrismaModel>;
    _min?: NestedStringNullableFilter<$PrismaModel>;
    _max?: NestedStringNullableFilter<$PrismaModel>;
  };

  export type IntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>;
    in?: number[] | ListIntFieldRefInput<$PrismaModel>;
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>;
    lt?: number | IntFieldRefInput<$PrismaModel>;
    lte?: number | IntFieldRefInput<$PrismaModel>;
    gt?: number | IntFieldRefInput<$PrismaModel>;
    gte?: number | IntFieldRefInput<$PrismaModel>;
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number;
    _count?: NestedIntFilter<$PrismaModel>;
    _avg?: NestedFloatFilter<$PrismaModel>;
    _sum?: NestedIntFilter<$PrismaModel>;
    _min?: NestedIntFilter<$PrismaModel>;
    _max?: NestedIntFilter<$PrismaModel>;
  };

  export type DateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>;
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>;
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string;
    _count?: NestedIntFilter<$PrismaModel>;
    _min?: NestedDateTimeFilter<$PrismaModel>;
    _max?: NestedDateTimeFilter<$PrismaModel>;
  };
  export type JsonNullableWithAggregatesFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<
          Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>,
          Exclude<keyof Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, "path">
        >,
        Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, "path">>;

  export type JsonNullableWithAggregatesFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter;
    path?: string[];
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>;
    string_contains?: string | StringFieldRefInput<$PrismaModel>;
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>;
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>;
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null;
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null;
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null;
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>;
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>;
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>;
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>;
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter;
    _count?: NestedIntNullableFilter<$PrismaModel>;
    _min?: NestedJsonNullableFilter<$PrismaModel>;
    _max?: NestedJsonNullableFilter<$PrismaModel>;
  };

  export type BoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>;
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean;
    _count?: NestedIntFilter<$PrismaModel>;
    _min?: NestedBoolFilter<$PrismaModel>;
    _max?: NestedBoolFilter<$PrismaModel>;
  };

  export type DateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null;
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null;
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null;
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null;
    _count?: NestedIntNullableFilter<$PrismaModel>;
    _min?: NestedDateTimeNullableFilter<$PrismaModel>;
    _max?: NestedDateTimeNullableFilter<$PrismaModel>;
  };

  export type SessionCountOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    token?: SortOrder;
    expires?: SortOrder;
    created_at?: SortOrder;
  };

  export type SessionMaxOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    token?: SortOrder;
    expires?: SortOrder;
    created_at?: SortOrder;
  };

  export type SessionMinOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    token?: SortOrder;
    expires?: SortOrder;
    created_at?: SortOrder;
  };

  export type UserScalarRelationFilter = {
    is?: UserWhereInput;
    isNot?: UserWhereInput;
  };

  export type LoginHistoryCountOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    ip_address?: SortOrder;
    device?: SortOrder;
    browser?: SortOrder;
    location?: SortOrder;
    login_time?: SortOrder;
  };

  export type LoginHistoryMaxOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    ip_address?: SortOrder;
    device?: SortOrder;
    browser?: SortOrder;
    location?: SortOrder;
    login_time?: SortOrder;
  };

  export type LoginHistoryMinOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    ip_address?: SortOrder;
    device?: SortOrder;
    browser?: SortOrder;
    location?: SortOrder;
    login_time?: SortOrder;
  };

  export type PasswordResetCountOrderByAggregateInput = {
    id?: SortOrder;
    email?: SortOrder;
    token?: SortOrder;
    expires?: SortOrder;
    created_at?: SortOrder;
  };

  export type PasswordResetMaxOrderByAggregateInput = {
    id?: SortOrder;
    email?: SortOrder;
    token?: SortOrder;
    expires?: SortOrder;
    created_at?: SortOrder;
  };

  export type PasswordResetMinOrderByAggregateInput = {
    id?: SortOrder;
    email?: SortOrder;
    token?: SortOrder;
    expires?: SortOrder;
    created_at?: SortOrder;
  };

  export type FloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>;
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>;
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>;
    lt?: number | FloatFieldRefInput<$PrismaModel>;
    lte?: number | FloatFieldRefInput<$PrismaModel>;
    gt?: number | FloatFieldRefInput<$PrismaModel>;
    gte?: number | FloatFieldRefInput<$PrismaModel>;
    not?: NestedFloatFilter<$PrismaModel> | number;
  };

  export type JourneyCountOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    from_name?: SortOrder;
    to_name?: SortOrder;
    duration?: SortOrder;
    distance?: SortOrder;
    risk_level?: SortOrder;
    status?: SortOrder;
    created_at?: SortOrder;
  };

  export type JourneyAvgOrderByAggregateInput = {
    duration?: SortOrder;
    distance?: SortOrder;
  };

  export type JourneyMaxOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    from_name?: SortOrder;
    to_name?: SortOrder;
    duration?: SortOrder;
    distance?: SortOrder;
    risk_level?: SortOrder;
    status?: SortOrder;
    created_at?: SortOrder;
  };

  export type JourneyMinOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    from_name?: SortOrder;
    to_name?: SortOrder;
    duration?: SortOrder;
    distance?: SortOrder;
    risk_level?: SortOrder;
    status?: SortOrder;
    created_at?: SortOrder;
  };

  export type JourneySumOrderByAggregateInput = {
    duration?: SortOrder;
    distance?: SortOrder;
  };

  export type FloatWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>;
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>;
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>;
    lt?: number | FloatFieldRefInput<$PrismaModel>;
    lte?: number | FloatFieldRefInput<$PrismaModel>;
    gt?: number | FloatFieldRefInput<$PrismaModel>;
    gte?: number | FloatFieldRefInput<$PrismaModel>;
    not?: NestedFloatWithAggregatesFilter<$PrismaModel> | number;
    _count?: NestedIntFilter<$PrismaModel>;
    _avg?: NestedFloatFilter<$PrismaModel>;
    _sum?: NestedFloatFilter<$PrismaModel>;
    _min?: NestedFloatFilter<$PrismaModel>;
    _max?: NestedFloatFilter<$PrismaModel>;
  };

  export type ReportCountOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    title?: SortOrder;
    location?: SortOrder;
    time_ago?: SortOrder;
    distance_away?: SortOrder;
    risk_level?: SortOrder;
    created_at?: SortOrder;
  };

  export type ReportMaxOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    title?: SortOrder;
    location?: SortOrder;
    time_ago?: SortOrder;
    distance_away?: SortOrder;
    risk_level?: SortOrder;
    created_at?: SortOrder;
  };

  export type ReportMinOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    title?: SortOrder;
    location?: SortOrder;
    time_ago?: SortOrder;
    distance_away?: SortOrder;
    risk_level?: SortOrder;
    created_at?: SortOrder;
  };

  export type NotificationCountOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    title?: SortOrder;
    message?: SortOrder;
    read?: SortOrder;
    created_at?: SortOrder;
  };

  export type NotificationMaxOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    title?: SortOrder;
    message?: SortOrder;
    read?: SortOrder;
    created_at?: SortOrder;
  };

  export type NotificationMinOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    title?: SortOrder;
    message?: SortOrder;
    read?: SortOrder;
    created_at?: SortOrder;
  };

  export type UserPreferenceCountOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    risk_alerts?: SortOrder;
    silent_guardian?: SortOrder;
    location_sharing?: SortOrder;
  };

  export type UserPreferenceMaxOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    risk_alerts?: SortOrder;
    silent_guardian?: SortOrder;
    location_sharing?: SortOrder;
  };

  export type UserPreferenceMinOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    risk_alerts?: SortOrder;
    silent_guardian?: SortOrder;
    location_sharing?: SortOrder;
  };

  export type RideVerificationCountOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    vehicle_number?: SortOrder;
    driver_name?: SortOrder;
    ride_provider?: SortOrder;
    verification_status?: SortOrder;
    safety_score?: SortOrder;
    verification_time?: SortOrder;
    pickup_location?: SortOrder;
    destination?: SortOrder;
    created_at?: SortOrder;
  };

  export type RideVerificationAvgOrderByAggregateInput = {
    safety_score?: SortOrder;
  };

  export type RideVerificationMaxOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    vehicle_number?: SortOrder;
    driver_name?: SortOrder;
    ride_provider?: SortOrder;
    verification_status?: SortOrder;
    safety_score?: SortOrder;
    verification_time?: SortOrder;
    pickup_location?: SortOrder;
    destination?: SortOrder;
    created_at?: SortOrder;
  };

  export type RideVerificationMinOrderByAggregateInput = {
    id?: SortOrder;
    user_id?: SortOrder;
    vehicle_number?: SortOrder;
    driver_name?: SortOrder;
    ride_provider?: SortOrder;
    verification_status?: SortOrder;
    safety_score?: SortOrder;
    verification_time?: SortOrder;
    pickup_location?: SortOrder;
    destination?: SortOrder;
    created_at?: SortOrder;
  };

  export type RideVerificationSumOrderByAggregateInput = {
    safety_score?: SortOrder;
  };

  export type LoginHistoryCreateNestedManyWithoutUserInput = {
    create?:
      | XOR<LoginHistoryCreateWithoutUserInput, LoginHistoryUncheckedCreateWithoutUserInput>
      | LoginHistoryCreateWithoutUserInput[]
      | LoginHistoryUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      LoginHistoryCreateOrConnectWithoutUserInput | LoginHistoryCreateOrConnectWithoutUserInput[];
    createMany?: LoginHistoryCreateManyUserInputEnvelope;
    connect?: LoginHistoryWhereUniqueInput | LoginHistoryWhereUniqueInput[];
  };

  export type JourneyCreateNestedManyWithoutUserInput = {
    create?:
      | XOR<JourneyCreateWithoutUserInput, JourneyUncheckedCreateWithoutUserInput>
      | JourneyCreateWithoutUserInput[]
      | JourneyUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      JourneyCreateOrConnectWithoutUserInput | JourneyCreateOrConnectWithoutUserInput[];
    createMany?: JourneyCreateManyUserInputEnvelope;
    connect?: JourneyWhereUniqueInput | JourneyWhereUniqueInput[];
  };

  export type ReportCreateNestedManyWithoutUserInput = {
    create?:
      | XOR<ReportCreateWithoutUserInput, ReportUncheckedCreateWithoutUserInput>
      | ReportCreateWithoutUserInput[]
      | ReportUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      ReportCreateOrConnectWithoutUserInput | ReportCreateOrConnectWithoutUserInput[];
    createMany?: ReportCreateManyUserInputEnvelope;
    connect?: ReportWhereUniqueInput | ReportWhereUniqueInput[];
  };

  export type NotificationCreateNestedManyWithoutUserInput = {
    create?:
      | XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput>
      | NotificationCreateWithoutUserInput[]
      | NotificationUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      NotificationCreateOrConnectWithoutUserInput | NotificationCreateOrConnectWithoutUserInput[];
    createMany?: NotificationCreateManyUserInputEnvelope;
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[];
  };

  export type UserPreferenceCreateNestedOneWithoutUserInput = {
    create?: XOR<
      UserPreferenceCreateWithoutUserInput,
      UserPreferenceUncheckedCreateWithoutUserInput
    >;
    connectOrCreate?: UserPreferenceCreateOrConnectWithoutUserInput;
    connect?: UserPreferenceWhereUniqueInput;
  };

  export type RideVerificationCreateNestedManyWithoutUserInput = {
    create?:
      | XOR<RideVerificationCreateWithoutUserInput, RideVerificationUncheckedCreateWithoutUserInput>
      | RideVerificationCreateWithoutUserInput[]
      | RideVerificationUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      | RideVerificationCreateOrConnectWithoutUserInput
      | RideVerificationCreateOrConnectWithoutUserInput[];
    createMany?: RideVerificationCreateManyUserInputEnvelope;
    connect?: RideVerificationWhereUniqueInput | RideVerificationWhereUniqueInput[];
  };

  export type LoginHistoryUncheckedCreateNestedManyWithoutUserInput = {
    create?:
      | XOR<LoginHistoryCreateWithoutUserInput, LoginHistoryUncheckedCreateWithoutUserInput>
      | LoginHistoryCreateWithoutUserInput[]
      | LoginHistoryUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      LoginHistoryCreateOrConnectWithoutUserInput | LoginHistoryCreateOrConnectWithoutUserInput[];
    createMany?: LoginHistoryCreateManyUserInputEnvelope;
    connect?: LoginHistoryWhereUniqueInput | LoginHistoryWhereUniqueInput[];
  };

  export type JourneyUncheckedCreateNestedManyWithoutUserInput = {
    create?:
      | XOR<JourneyCreateWithoutUserInput, JourneyUncheckedCreateWithoutUserInput>
      | JourneyCreateWithoutUserInput[]
      | JourneyUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      JourneyCreateOrConnectWithoutUserInput | JourneyCreateOrConnectWithoutUserInput[];
    createMany?: JourneyCreateManyUserInputEnvelope;
    connect?: JourneyWhereUniqueInput | JourneyWhereUniqueInput[];
  };

  export type ReportUncheckedCreateNestedManyWithoutUserInput = {
    create?:
      | XOR<ReportCreateWithoutUserInput, ReportUncheckedCreateWithoutUserInput>
      | ReportCreateWithoutUserInput[]
      | ReportUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      ReportCreateOrConnectWithoutUserInput | ReportCreateOrConnectWithoutUserInput[];
    createMany?: ReportCreateManyUserInputEnvelope;
    connect?: ReportWhereUniqueInput | ReportWhereUniqueInput[];
  };

  export type NotificationUncheckedCreateNestedManyWithoutUserInput = {
    create?:
      | XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput>
      | NotificationCreateWithoutUserInput[]
      | NotificationUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      NotificationCreateOrConnectWithoutUserInput | NotificationCreateOrConnectWithoutUserInput[];
    createMany?: NotificationCreateManyUserInputEnvelope;
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[];
  };

  export type UserPreferenceUncheckedCreateNestedOneWithoutUserInput = {
    create?: XOR<
      UserPreferenceCreateWithoutUserInput,
      UserPreferenceUncheckedCreateWithoutUserInput
    >;
    connectOrCreate?: UserPreferenceCreateOrConnectWithoutUserInput;
    connect?: UserPreferenceWhereUniqueInput;
  };

  export type RideVerificationUncheckedCreateNestedManyWithoutUserInput = {
    create?:
      | XOR<RideVerificationCreateWithoutUserInput, RideVerificationUncheckedCreateWithoutUserInput>
      | RideVerificationCreateWithoutUserInput[]
      | RideVerificationUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      | RideVerificationCreateOrConnectWithoutUserInput
      | RideVerificationCreateOrConnectWithoutUserInput[];
    createMany?: RideVerificationCreateManyUserInputEnvelope;
    connect?: RideVerificationWhereUniqueInput | RideVerificationWhereUniqueInput[];
  };

  export type StringFieldUpdateOperationsInput = {
    set?: string;
  };

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null;
  };

  export type IntFieldUpdateOperationsInput = {
    set?: number;
    increment?: number;
    decrement?: number;
    multiply?: number;
    divide?: number;
  };

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string;
  };

  export type BoolFieldUpdateOperationsInput = {
    set?: boolean;
  };

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null;
  };

  export type LoginHistoryUpdateManyWithoutUserNestedInput = {
    create?:
      | XOR<LoginHistoryCreateWithoutUserInput, LoginHistoryUncheckedCreateWithoutUserInput>
      | LoginHistoryCreateWithoutUserInput[]
      | LoginHistoryUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      LoginHistoryCreateOrConnectWithoutUserInput | LoginHistoryCreateOrConnectWithoutUserInput[];
    upsert?:
      | LoginHistoryUpsertWithWhereUniqueWithoutUserInput
      | LoginHistoryUpsertWithWhereUniqueWithoutUserInput[];
    createMany?: LoginHistoryCreateManyUserInputEnvelope;
    set?: LoginHistoryWhereUniqueInput | LoginHistoryWhereUniqueInput[];
    disconnect?: LoginHistoryWhereUniqueInput | LoginHistoryWhereUniqueInput[];
    delete?: LoginHistoryWhereUniqueInput | LoginHistoryWhereUniqueInput[];
    connect?: LoginHistoryWhereUniqueInput | LoginHistoryWhereUniqueInput[];
    update?:
      | LoginHistoryUpdateWithWhereUniqueWithoutUserInput
      | LoginHistoryUpdateWithWhereUniqueWithoutUserInput[];
    updateMany?:
      | LoginHistoryUpdateManyWithWhereWithoutUserInput
      | LoginHistoryUpdateManyWithWhereWithoutUserInput[];
    deleteMany?: LoginHistoryScalarWhereInput | LoginHistoryScalarWhereInput[];
  };

  export type JourneyUpdateManyWithoutUserNestedInput = {
    create?:
      | XOR<JourneyCreateWithoutUserInput, JourneyUncheckedCreateWithoutUserInput>
      | JourneyCreateWithoutUserInput[]
      | JourneyUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      JourneyCreateOrConnectWithoutUserInput | JourneyCreateOrConnectWithoutUserInput[];
    upsert?:
      JourneyUpsertWithWhereUniqueWithoutUserInput | JourneyUpsertWithWhereUniqueWithoutUserInput[];
    createMany?: JourneyCreateManyUserInputEnvelope;
    set?: JourneyWhereUniqueInput | JourneyWhereUniqueInput[];
    disconnect?: JourneyWhereUniqueInput | JourneyWhereUniqueInput[];
    delete?: JourneyWhereUniqueInput | JourneyWhereUniqueInput[];
    connect?: JourneyWhereUniqueInput | JourneyWhereUniqueInput[];
    update?:
      JourneyUpdateWithWhereUniqueWithoutUserInput | JourneyUpdateWithWhereUniqueWithoutUserInput[];
    updateMany?:
      JourneyUpdateManyWithWhereWithoutUserInput | JourneyUpdateManyWithWhereWithoutUserInput[];
    deleteMany?: JourneyScalarWhereInput | JourneyScalarWhereInput[];
  };

  export type ReportUpdateManyWithoutUserNestedInput = {
    create?:
      | XOR<ReportCreateWithoutUserInput, ReportUncheckedCreateWithoutUserInput>
      | ReportCreateWithoutUserInput[]
      | ReportUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      ReportCreateOrConnectWithoutUserInput | ReportCreateOrConnectWithoutUserInput[];
    upsert?:
      ReportUpsertWithWhereUniqueWithoutUserInput | ReportUpsertWithWhereUniqueWithoutUserInput[];
    createMany?: ReportCreateManyUserInputEnvelope;
    set?: ReportWhereUniqueInput | ReportWhereUniqueInput[];
    disconnect?: ReportWhereUniqueInput | ReportWhereUniqueInput[];
    delete?: ReportWhereUniqueInput | ReportWhereUniqueInput[];
    connect?: ReportWhereUniqueInput | ReportWhereUniqueInput[];
    update?:
      ReportUpdateWithWhereUniqueWithoutUserInput | ReportUpdateWithWhereUniqueWithoutUserInput[];
    updateMany?:
      ReportUpdateManyWithWhereWithoutUserInput | ReportUpdateManyWithWhereWithoutUserInput[];
    deleteMany?: ReportScalarWhereInput | ReportScalarWhereInput[];
  };

  export type NotificationUpdateManyWithoutUserNestedInput = {
    create?:
      | XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput>
      | NotificationCreateWithoutUserInput[]
      | NotificationUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      NotificationCreateOrConnectWithoutUserInput | NotificationCreateOrConnectWithoutUserInput[];
    upsert?:
      | NotificationUpsertWithWhereUniqueWithoutUserInput
      | NotificationUpsertWithWhereUniqueWithoutUserInput[];
    createMany?: NotificationCreateManyUserInputEnvelope;
    set?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[];
    disconnect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[];
    delete?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[];
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[];
    update?:
      | NotificationUpdateWithWhereUniqueWithoutUserInput
      | NotificationUpdateWithWhereUniqueWithoutUserInput[];
    updateMany?:
      | NotificationUpdateManyWithWhereWithoutUserInput
      | NotificationUpdateManyWithWhereWithoutUserInput[];
    deleteMany?: NotificationScalarWhereInput | NotificationScalarWhereInput[];
  };

  export type UserPreferenceUpdateOneWithoutUserNestedInput = {
    create?: XOR<
      UserPreferenceCreateWithoutUserInput,
      UserPreferenceUncheckedCreateWithoutUserInput
    >;
    connectOrCreate?: UserPreferenceCreateOrConnectWithoutUserInput;
    upsert?: UserPreferenceUpsertWithoutUserInput;
    disconnect?: UserPreferenceWhereInput | boolean;
    delete?: UserPreferenceWhereInput | boolean;
    connect?: UserPreferenceWhereUniqueInput;
    update?: XOR<
      XOR<UserPreferenceUpdateToOneWithWhereWithoutUserInput, UserPreferenceUpdateWithoutUserInput>,
      UserPreferenceUncheckedUpdateWithoutUserInput
    >;
  };

  export type RideVerificationUpdateManyWithoutUserNestedInput = {
    create?:
      | XOR<RideVerificationCreateWithoutUserInput, RideVerificationUncheckedCreateWithoutUserInput>
      | RideVerificationCreateWithoutUserInput[]
      | RideVerificationUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      | RideVerificationCreateOrConnectWithoutUserInput
      | RideVerificationCreateOrConnectWithoutUserInput[];
    upsert?:
      | RideVerificationUpsertWithWhereUniqueWithoutUserInput
      | RideVerificationUpsertWithWhereUniqueWithoutUserInput[];
    createMany?: RideVerificationCreateManyUserInputEnvelope;
    set?: RideVerificationWhereUniqueInput | RideVerificationWhereUniqueInput[];
    disconnect?: RideVerificationWhereUniqueInput | RideVerificationWhereUniqueInput[];
    delete?: RideVerificationWhereUniqueInput | RideVerificationWhereUniqueInput[];
    connect?: RideVerificationWhereUniqueInput | RideVerificationWhereUniqueInput[];
    update?:
      | RideVerificationUpdateWithWhereUniqueWithoutUserInput
      | RideVerificationUpdateWithWhereUniqueWithoutUserInput[];
    updateMany?:
      | RideVerificationUpdateManyWithWhereWithoutUserInput
      | RideVerificationUpdateManyWithWhereWithoutUserInput[];
    deleteMany?: RideVerificationScalarWhereInput | RideVerificationScalarWhereInput[];
  };

  export type LoginHistoryUncheckedUpdateManyWithoutUserNestedInput = {
    create?:
      | XOR<LoginHistoryCreateWithoutUserInput, LoginHistoryUncheckedCreateWithoutUserInput>
      | LoginHistoryCreateWithoutUserInput[]
      | LoginHistoryUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      LoginHistoryCreateOrConnectWithoutUserInput | LoginHistoryCreateOrConnectWithoutUserInput[];
    upsert?:
      | LoginHistoryUpsertWithWhereUniqueWithoutUserInput
      | LoginHistoryUpsertWithWhereUniqueWithoutUserInput[];
    createMany?: LoginHistoryCreateManyUserInputEnvelope;
    set?: LoginHistoryWhereUniqueInput | LoginHistoryWhereUniqueInput[];
    disconnect?: LoginHistoryWhereUniqueInput | LoginHistoryWhereUniqueInput[];
    delete?: LoginHistoryWhereUniqueInput | LoginHistoryWhereUniqueInput[];
    connect?: LoginHistoryWhereUniqueInput | LoginHistoryWhereUniqueInput[];
    update?:
      | LoginHistoryUpdateWithWhereUniqueWithoutUserInput
      | LoginHistoryUpdateWithWhereUniqueWithoutUserInput[];
    updateMany?:
      | LoginHistoryUpdateManyWithWhereWithoutUserInput
      | LoginHistoryUpdateManyWithWhereWithoutUserInput[];
    deleteMany?: LoginHistoryScalarWhereInput | LoginHistoryScalarWhereInput[];
  };

  export type JourneyUncheckedUpdateManyWithoutUserNestedInput = {
    create?:
      | XOR<JourneyCreateWithoutUserInput, JourneyUncheckedCreateWithoutUserInput>
      | JourneyCreateWithoutUserInput[]
      | JourneyUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      JourneyCreateOrConnectWithoutUserInput | JourneyCreateOrConnectWithoutUserInput[];
    upsert?:
      JourneyUpsertWithWhereUniqueWithoutUserInput | JourneyUpsertWithWhereUniqueWithoutUserInput[];
    createMany?: JourneyCreateManyUserInputEnvelope;
    set?: JourneyWhereUniqueInput | JourneyWhereUniqueInput[];
    disconnect?: JourneyWhereUniqueInput | JourneyWhereUniqueInput[];
    delete?: JourneyWhereUniqueInput | JourneyWhereUniqueInput[];
    connect?: JourneyWhereUniqueInput | JourneyWhereUniqueInput[];
    update?:
      JourneyUpdateWithWhereUniqueWithoutUserInput | JourneyUpdateWithWhereUniqueWithoutUserInput[];
    updateMany?:
      JourneyUpdateManyWithWhereWithoutUserInput | JourneyUpdateManyWithWhereWithoutUserInput[];
    deleteMany?: JourneyScalarWhereInput | JourneyScalarWhereInput[];
  };

  export type ReportUncheckedUpdateManyWithoutUserNestedInput = {
    create?:
      | XOR<ReportCreateWithoutUserInput, ReportUncheckedCreateWithoutUserInput>
      | ReportCreateWithoutUserInput[]
      | ReportUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      ReportCreateOrConnectWithoutUserInput | ReportCreateOrConnectWithoutUserInput[];
    upsert?:
      ReportUpsertWithWhereUniqueWithoutUserInput | ReportUpsertWithWhereUniqueWithoutUserInput[];
    createMany?: ReportCreateManyUserInputEnvelope;
    set?: ReportWhereUniqueInput | ReportWhereUniqueInput[];
    disconnect?: ReportWhereUniqueInput | ReportWhereUniqueInput[];
    delete?: ReportWhereUniqueInput | ReportWhereUniqueInput[];
    connect?: ReportWhereUniqueInput | ReportWhereUniqueInput[];
    update?:
      ReportUpdateWithWhereUniqueWithoutUserInput | ReportUpdateWithWhereUniqueWithoutUserInput[];
    updateMany?:
      ReportUpdateManyWithWhereWithoutUserInput | ReportUpdateManyWithWhereWithoutUserInput[];
    deleteMany?: ReportScalarWhereInput | ReportScalarWhereInput[];
  };

  export type NotificationUncheckedUpdateManyWithoutUserNestedInput = {
    create?:
      | XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput>
      | NotificationCreateWithoutUserInput[]
      | NotificationUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      NotificationCreateOrConnectWithoutUserInput | NotificationCreateOrConnectWithoutUserInput[];
    upsert?:
      | NotificationUpsertWithWhereUniqueWithoutUserInput
      | NotificationUpsertWithWhereUniqueWithoutUserInput[];
    createMany?: NotificationCreateManyUserInputEnvelope;
    set?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[];
    disconnect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[];
    delete?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[];
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[];
    update?:
      | NotificationUpdateWithWhereUniqueWithoutUserInput
      | NotificationUpdateWithWhereUniqueWithoutUserInput[];
    updateMany?:
      | NotificationUpdateManyWithWhereWithoutUserInput
      | NotificationUpdateManyWithWhereWithoutUserInput[];
    deleteMany?: NotificationScalarWhereInput | NotificationScalarWhereInput[];
  };

  export type UserPreferenceUncheckedUpdateOneWithoutUserNestedInput = {
    create?: XOR<
      UserPreferenceCreateWithoutUserInput,
      UserPreferenceUncheckedCreateWithoutUserInput
    >;
    connectOrCreate?: UserPreferenceCreateOrConnectWithoutUserInput;
    upsert?: UserPreferenceUpsertWithoutUserInput;
    disconnect?: UserPreferenceWhereInput | boolean;
    delete?: UserPreferenceWhereInput | boolean;
    connect?: UserPreferenceWhereUniqueInput;
    update?: XOR<
      XOR<UserPreferenceUpdateToOneWithWhereWithoutUserInput, UserPreferenceUpdateWithoutUserInput>,
      UserPreferenceUncheckedUpdateWithoutUserInput
    >;
  };

  export type RideVerificationUncheckedUpdateManyWithoutUserNestedInput = {
    create?:
      | XOR<RideVerificationCreateWithoutUserInput, RideVerificationUncheckedCreateWithoutUserInput>
      | RideVerificationCreateWithoutUserInput[]
      | RideVerificationUncheckedCreateWithoutUserInput[];
    connectOrCreate?:
      | RideVerificationCreateOrConnectWithoutUserInput
      | RideVerificationCreateOrConnectWithoutUserInput[];
    upsert?:
      | RideVerificationUpsertWithWhereUniqueWithoutUserInput
      | RideVerificationUpsertWithWhereUniqueWithoutUserInput[];
    createMany?: RideVerificationCreateManyUserInputEnvelope;
    set?: RideVerificationWhereUniqueInput | RideVerificationWhereUniqueInput[];
    disconnect?: RideVerificationWhereUniqueInput | RideVerificationWhereUniqueInput[];
    delete?: RideVerificationWhereUniqueInput | RideVerificationWhereUniqueInput[];
    connect?: RideVerificationWhereUniqueInput | RideVerificationWhereUniqueInput[];
    update?:
      | RideVerificationUpdateWithWhereUniqueWithoutUserInput
      | RideVerificationUpdateWithWhereUniqueWithoutUserInput[];
    updateMany?:
      | RideVerificationUpdateManyWithWhereWithoutUserInput
      | RideVerificationUpdateManyWithWhereWithoutUserInput[];
    deleteMany?: RideVerificationScalarWhereInput | RideVerificationScalarWhereInput[];
  };

  export type UserCreateNestedOneWithoutLogin_historiesInput = {
    create?: XOR<
      UserCreateWithoutLogin_historiesInput,
      UserUncheckedCreateWithoutLogin_historiesInput
    >;
    connectOrCreate?: UserCreateOrConnectWithoutLogin_historiesInput;
    connect?: UserWhereUniqueInput;
  };

  export type UserUpdateOneRequiredWithoutLogin_historiesNestedInput = {
    create?: XOR<
      UserCreateWithoutLogin_historiesInput,
      UserUncheckedCreateWithoutLogin_historiesInput
    >;
    connectOrCreate?: UserCreateOrConnectWithoutLogin_historiesInput;
    upsert?: UserUpsertWithoutLogin_historiesInput;
    connect?: UserWhereUniqueInput;
    update?: XOR<
      XOR<
        UserUpdateToOneWithWhereWithoutLogin_historiesInput,
        UserUpdateWithoutLogin_historiesInput
      >,
      UserUncheckedUpdateWithoutLogin_historiesInput
    >;
  };

  export type UserCreateNestedOneWithoutJourneysInput = {
    create?: XOR<UserCreateWithoutJourneysInput, UserUncheckedCreateWithoutJourneysInput>;
    connectOrCreate?: UserCreateOrConnectWithoutJourneysInput;
    connect?: UserWhereUniqueInput;
  };

  export type FloatFieldUpdateOperationsInput = {
    set?: number;
    increment?: number;
    decrement?: number;
    multiply?: number;
    divide?: number;
  };

  export type UserUpdateOneRequiredWithoutJourneysNestedInput = {
    create?: XOR<UserCreateWithoutJourneysInput, UserUncheckedCreateWithoutJourneysInput>;
    connectOrCreate?: UserCreateOrConnectWithoutJourneysInput;
    upsert?: UserUpsertWithoutJourneysInput;
    connect?: UserWhereUniqueInput;
    update?: XOR<
      XOR<UserUpdateToOneWithWhereWithoutJourneysInput, UserUpdateWithoutJourneysInput>,
      UserUncheckedUpdateWithoutJourneysInput
    >;
  };

  export type UserCreateNestedOneWithoutReportsInput = {
    create?: XOR<UserCreateWithoutReportsInput, UserUncheckedCreateWithoutReportsInput>;
    connectOrCreate?: UserCreateOrConnectWithoutReportsInput;
    connect?: UserWhereUniqueInput;
  };

  export type UserUpdateOneRequiredWithoutReportsNestedInput = {
    create?: XOR<UserCreateWithoutReportsInput, UserUncheckedCreateWithoutReportsInput>;
    connectOrCreate?: UserCreateOrConnectWithoutReportsInput;
    upsert?: UserUpsertWithoutReportsInput;
    connect?: UserWhereUniqueInput;
    update?: XOR<
      XOR<UserUpdateToOneWithWhereWithoutReportsInput, UserUpdateWithoutReportsInput>,
      UserUncheckedUpdateWithoutReportsInput
    >;
  };

  export type UserCreateNestedOneWithoutNotificationsInput = {
    create?: XOR<UserCreateWithoutNotificationsInput, UserUncheckedCreateWithoutNotificationsInput>;
    connectOrCreate?: UserCreateOrConnectWithoutNotificationsInput;
    connect?: UserWhereUniqueInput;
  };

  export type UserUpdateOneRequiredWithoutNotificationsNestedInput = {
    create?: XOR<UserCreateWithoutNotificationsInput, UserUncheckedCreateWithoutNotificationsInput>;
    connectOrCreate?: UserCreateOrConnectWithoutNotificationsInput;
    upsert?: UserUpsertWithoutNotificationsInput;
    connect?: UserWhereUniqueInput;
    update?: XOR<
      XOR<UserUpdateToOneWithWhereWithoutNotificationsInput, UserUpdateWithoutNotificationsInput>,
      UserUncheckedUpdateWithoutNotificationsInput
    >;
  };

  export type UserCreateNestedOneWithoutPreferencesInput = {
    create?: XOR<UserCreateWithoutPreferencesInput, UserUncheckedCreateWithoutPreferencesInput>;
    connectOrCreate?: UserCreateOrConnectWithoutPreferencesInput;
    connect?: UserWhereUniqueInput;
  };

  export type UserUpdateOneRequiredWithoutPreferencesNestedInput = {
    create?: XOR<UserCreateWithoutPreferencesInput, UserUncheckedCreateWithoutPreferencesInput>;
    connectOrCreate?: UserCreateOrConnectWithoutPreferencesInput;
    upsert?: UserUpsertWithoutPreferencesInput;
    connect?: UserWhereUniqueInput;
    update?: XOR<
      XOR<UserUpdateToOneWithWhereWithoutPreferencesInput, UserUpdateWithoutPreferencesInput>,
      UserUncheckedUpdateWithoutPreferencesInput
    >;
  };

  export type UserCreateNestedOneWithoutRide_verificationsInput = {
    create?: XOR<
      UserCreateWithoutRide_verificationsInput,
      UserUncheckedCreateWithoutRide_verificationsInput
    >;
    connectOrCreate?: UserCreateOrConnectWithoutRide_verificationsInput;
    connect?: UserWhereUniqueInput;
  };

  export type UserUpdateOneRequiredWithoutRide_verificationsNestedInput = {
    create?: XOR<
      UserCreateWithoutRide_verificationsInput,
      UserUncheckedCreateWithoutRide_verificationsInput
    >;
    connectOrCreate?: UserCreateOrConnectWithoutRide_verificationsInput;
    upsert?: UserUpsertWithoutRide_verificationsInput;
    connect?: UserWhereUniqueInput;
    update?: XOR<
      XOR<
        UserUpdateToOneWithWhereWithoutRide_verificationsInput,
        UserUpdateWithoutRide_verificationsInput
      >,
      UserUncheckedUpdateWithoutRide_verificationsInput
    >;
  };

  export type NestedStringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>;
    in?: string[] | ListStringFieldRefInput<$PrismaModel>;
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>;
    lt?: string | StringFieldRefInput<$PrismaModel>;
    lte?: string | StringFieldRefInput<$PrismaModel>;
    gt?: string | StringFieldRefInput<$PrismaModel>;
    gte?: string | StringFieldRefInput<$PrismaModel>;
    contains?: string | StringFieldRefInput<$PrismaModel>;
    startsWith?: string | StringFieldRefInput<$PrismaModel>;
    endsWith?: string | StringFieldRefInput<$PrismaModel>;
    not?: NestedStringFilter<$PrismaModel> | string;
  };

  export type NestedStringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null;
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null;
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null;
    lt?: string | StringFieldRefInput<$PrismaModel>;
    lte?: string | StringFieldRefInput<$PrismaModel>;
    gt?: string | StringFieldRefInput<$PrismaModel>;
    gte?: string | StringFieldRefInput<$PrismaModel>;
    contains?: string | StringFieldRefInput<$PrismaModel>;
    startsWith?: string | StringFieldRefInput<$PrismaModel>;
    endsWith?: string | StringFieldRefInput<$PrismaModel>;
    not?: NestedStringNullableFilter<$PrismaModel> | string | null;
  };

  export type NestedIntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>;
    in?: number[] | ListIntFieldRefInput<$PrismaModel>;
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>;
    lt?: number | IntFieldRefInput<$PrismaModel>;
    lte?: number | IntFieldRefInput<$PrismaModel>;
    gt?: number | IntFieldRefInput<$PrismaModel>;
    gte?: number | IntFieldRefInput<$PrismaModel>;
    not?: NestedIntFilter<$PrismaModel> | number;
  };

  export type NestedDateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>;
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>;
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string;
  };

  export type NestedBoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>;
    not?: NestedBoolFilter<$PrismaModel> | boolean;
  };

  export type NestedDateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null;
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null;
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null;
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null;
  };

  export type NestedStringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>;
    in?: string[] | ListStringFieldRefInput<$PrismaModel>;
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>;
    lt?: string | StringFieldRefInput<$PrismaModel>;
    lte?: string | StringFieldRefInput<$PrismaModel>;
    gt?: string | StringFieldRefInput<$PrismaModel>;
    gte?: string | StringFieldRefInput<$PrismaModel>;
    contains?: string | StringFieldRefInput<$PrismaModel>;
    startsWith?: string | StringFieldRefInput<$PrismaModel>;
    endsWith?: string | StringFieldRefInput<$PrismaModel>;
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string;
    _count?: NestedIntFilter<$PrismaModel>;
    _min?: NestedStringFilter<$PrismaModel>;
    _max?: NestedStringFilter<$PrismaModel>;
  };

  export type NestedStringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null;
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null;
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null;
    lt?: string | StringFieldRefInput<$PrismaModel>;
    lte?: string | StringFieldRefInput<$PrismaModel>;
    gt?: string | StringFieldRefInput<$PrismaModel>;
    gte?: string | StringFieldRefInput<$PrismaModel>;
    contains?: string | StringFieldRefInput<$PrismaModel>;
    startsWith?: string | StringFieldRefInput<$PrismaModel>;
    endsWith?: string | StringFieldRefInput<$PrismaModel>;
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null;
    _count?: NestedIntNullableFilter<$PrismaModel>;
    _min?: NestedStringNullableFilter<$PrismaModel>;
    _max?: NestedStringNullableFilter<$PrismaModel>;
  };

  export type NestedIntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null;
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null;
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null;
    lt?: number | IntFieldRefInput<$PrismaModel>;
    lte?: number | IntFieldRefInput<$PrismaModel>;
    gt?: number | IntFieldRefInput<$PrismaModel>;
    gte?: number | IntFieldRefInput<$PrismaModel>;
    not?: NestedIntNullableFilter<$PrismaModel> | number | null;
  };

  export type NestedIntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>;
    in?: number[] | ListIntFieldRefInput<$PrismaModel>;
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>;
    lt?: number | IntFieldRefInput<$PrismaModel>;
    lte?: number | IntFieldRefInput<$PrismaModel>;
    gt?: number | IntFieldRefInput<$PrismaModel>;
    gte?: number | IntFieldRefInput<$PrismaModel>;
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number;
    _count?: NestedIntFilter<$PrismaModel>;
    _avg?: NestedFloatFilter<$PrismaModel>;
    _sum?: NestedIntFilter<$PrismaModel>;
    _min?: NestedIntFilter<$PrismaModel>;
    _max?: NestedIntFilter<$PrismaModel>;
  };

  export type NestedFloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>;
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>;
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>;
    lt?: number | FloatFieldRefInput<$PrismaModel>;
    lte?: number | FloatFieldRefInput<$PrismaModel>;
    gt?: number | FloatFieldRefInput<$PrismaModel>;
    gte?: number | FloatFieldRefInput<$PrismaModel>;
    not?: NestedFloatFilter<$PrismaModel> | number;
  };

  export type NestedDateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>;
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>;
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string;
    _count?: NestedIntFilter<$PrismaModel>;
    _min?: NestedDateTimeFilter<$PrismaModel>;
    _max?: NestedDateTimeFilter<$PrismaModel>;
  };
  export type NestedJsonNullableFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<
          Required<NestedJsonNullableFilterBase<$PrismaModel>>,
          Exclude<keyof Required<NestedJsonNullableFilterBase<$PrismaModel>>, "path">
        >,
        Required<NestedJsonNullableFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<NestedJsonNullableFilterBase<$PrismaModel>>, "path">>;

  export type NestedJsonNullableFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter;
    path?: string[];
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>;
    string_contains?: string | StringFieldRefInput<$PrismaModel>;
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>;
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>;
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null;
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null;
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null;
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>;
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>;
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>;
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>;
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter;
  };

  export type NestedBoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>;
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean;
    _count?: NestedIntFilter<$PrismaModel>;
    _min?: NestedBoolFilter<$PrismaModel>;
    _max?: NestedBoolFilter<$PrismaModel>;
  };

  export type NestedDateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null;
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null;
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null;
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>;
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null;
    _count?: NestedIntNullableFilter<$PrismaModel>;
    _min?: NestedDateTimeNullableFilter<$PrismaModel>;
    _max?: NestedDateTimeNullableFilter<$PrismaModel>;
  };

  export type NestedFloatWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>;
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>;
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>;
    lt?: number | FloatFieldRefInput<$PrismaModel>;
    lte?: number | FloatFieldRefInput<$PrismaModel>;
    gt?: number | FloatFieldRefInput<$PrismaModel>;
    gte?: number | FloatFieldRefInput<$PrismaModel>;
    not?: NestedFloatWithAggregatesFilter<$PrismaModel> | number;
    _count?: NestedIntFilter<$PrismaModel>;
    _avg?: NestedFloatFilter<$PrismaModel>;
    _sum?: NestedFloatFilter<$PrismaModel>;
    _min?: NestedFloatFilter<$PrismaModel>;
    _max?: NestedFloatFilter<$PrismaModel>;
  };

  export type LoginHistoryCreateWithoutUserInput = {
    id?: string;
    ip_address?: string | null;
    device?: string | null;
    browser?: string | null;
    location?: string | null;
    login_time?: Date | string;
  };

  export type LoginHistoryUncheckedCreateWithoutUserInput = {
    id?: string;
    ip_address?: string | null;
    device?: string | null;
    browser?: string | null;
    location?: string | null;
    login_time?: Date | string;
  };

  export type LoginHistoryCreateOrConnectWithoutUserInput = {
    where: LoginHistoryWhereUniqueInput;
    create: XOR<LoginHistoryCreateWithoutUserInput, LoginHistoryUncheckedCreateWithoutUserInput>;
  };

  export type LoginHistoryCreateManyUserInputEnvelope = {
    data: LoginHistoryCreateManyUserInput | LoginHistoryCreateManyUserInput[];
    skipDuplicates?: boolean;
  };

  export type JourneyCreateWithoutUserInput = {
    id?: string;
    from_name: string;
    to_name: string;
    duration: number;
    distance: number;
    risk_level: string;
    status: string;
    created_at?: Date | string;
  };

  export type JourneyUncheckedCreateWithoutUserInput = {
    id?: string;
    from_name: string;
    to_name: string;
    duration: number;
    distance: number;
    risk_level: string;
    status: string;
    created_at?: Date | string;
  };

  export type JourneyCreateOrConnectWithoutUserInput = {
    where: JourneyWhereUniqueInput;
    create: XOR<JourneyCreateWithoutUserInput, JourneyUncheckedCreateWithoutUserInput>;
  };

  export type JourneyCreateManyUserInputEnvelope = {
    data: JourneyCreateManyUserInput | JourneyCreateManyUserInput[];
    skipDuplicates?: boolean;
  };

  export type ReportCreateWithoutUserInput = {
    id?: string;
    title: string;
    location: string;
    time_ago: string;
    distance_away: string;
    risk_level: string;
    created_at?: Date | string;
  };

  export type ReportUncheckedCreateWithoutUserInput = {
    id?: string;
    title: string;
    location: string;
    time_ago: string;
    distance_away: string;
    risk_level: string;
    created_at?: Date | string;
  };

  export type ReportCreateOrConnectWithoutUserInput = {
    where: ReportWhereUniqueInput;
    create: XOR<ReportCreateWithoutUserInput, ReportUncheckedCreateWithoutUserInput>;
  };

  export type ReportCreateManyUserInputEnvelope = {
    data: ReportCreateManyUserInput | ReportCreateManyUserInput[];
    skipDuplicates?: boolean;
  };

  export type NotificationCreateWithoutUserInput = {
    id?: string;
    title: string;
    message: string;
    read?: boolean;
    created_at?: Date | string;
  };

  export type NotificationUncheckedCreateWithoutUserInput = {
    id?: string;
    title: string;
    message: string;
    read?: boolean;
    created_at?: Date | string;
  };

  export type NotificationCreateOrConnectWithoutUserInput = {
    where: NotificationWhereUniqueInput;
    create: XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput>;
  };

  export type NotificationCreateManyUserInputEnvelope = {
    data: NotificationCreateManyUserInput | NotificationCreateManyUserInput[];
    skipDuplicates?: boolean;
  };

  export type UserPreferenceCreateWithoutUserInput = {
    id?: string;
    risk_alerts?: boolean;
    silent_guardian?: boolean;
    location_sharing?: boolean;
  };

  export type UserPreferenceUncheckedCreateWithoutUserInput = {
    id?: string;
    risk_alerts?: boolean;
    silent_guardian?: boolean;
    location_sharing?: boolean;
  };

  export type UserPreferenceCreateOrConnectWithoutUserInput = {
    where: UserPreferenceWhereUniqueInput;
    create: XOR<
      UserPreferenceCreateWithoutUserInput,
      UserPreferenceUncheckedCreateWithoutUserInput
    >;
  };

  export type RideVerificationCreateWithoutUserInput = {
    id?: string;
    vehicle_number: string;
    driver_name: string;
    ride_provider: string;
    verification_status: string;
    safety_score: number;
    verification_time?: Date | string;
    pickup_location?: string | null;
    destination?: string | null;
    created_at?: Date | string;
  };

  export type RideVerificationUncheckedCreateWithoutUserInput = {
    id?: string;
    vehicle_number: string;
    driver_name: string;
    ride_provider: string;
    verification_status: string;
    safety_score: number;
    verification_time?: Date | string;
    pickup_location?: string | null;
    destination?: string | null;
    created_at?: Date | string;
  };

  export type RideVerificationCreateOrConnectWithoutUserInput = {
    where: RideVerificationWhereUniqueInput;
    create: XOR<
      RideVerificationCreateWithoutUserInput,
      RideVerificationUncheckedCreateWithoutUserInput
    >;
  };

  export type RideVerificationCreateManyUserInputEnvelope = {
    data: RideVerificationCreateManyUserInput | RideVerificationCreateManyUserInput[];
    skipDuplicates?: boolean;
  };

  export type LoginHistoryUpsertWithWhereUniqueWithoutUserInput = {
    where: LoginHistoryWhereUniqueInput;
    update: XOR<LoginHistoryUpdateWithoutUserInput, LoginHistoryUncheckedUpdateWithoutUserInput>;
    create: XOR<LoginHistoryCreateWithoutUserInput, LoginHistoryUncheckedCreateWithoutUserInput>;
  };

  export type LoginHistoryUpdateWithWhereUniqueWithoutUserInput = {
    where: LoginHistoryWhereUniqueInput;
    data: XOR<LoginHistoryUpdateWithoutUserInput, LoginHistoryUncheckedUpdateWithoutUserInput>;
  };

  export type LoginHistoryUpdateManyWithWhereWithoutUserInput = {
    where: LoginHistoryScalarWhereInput;
    data: XOR<LoginHistoryUpdateManyMutationInput, LoginHistoryUncheckedUpdateManyWithoutUserInput>;
  };

  export type LoginHistoryScalarWhereInput = {
    AND?: LoginHistoryScalarWhereInput | LoginHistoryScalarWhereInput[];
    OR?: LoginHistoryScalarWhereInput[];
    NOT?: LoginHistoryScalarWhereInput | LoginHistoryScalarWhereInput[];
    id?: StringFilter<"LoginHistory"> | string;
    user_id?: StringFilter<"LoginHistory"> | string;
    ip_address?: StringNullableFilter<"LoginHistory"> | string | null;
    device?: StringNullableFilter<"LoginHistory"> | string | null;
    browser?: StringNullableFilter<"LoginHistory"> | string | null;
    location?: StringNullableFilter<"LoginHistory"> | string | null;
    login_time?: DateTimeFilter<"LoginHistory"> | Date | string;
  };

  export type JourneyUpsertWithWhereUniqueWithoutUserInput = {
    where: JourneyWhereUniqueInput;
    update: XOR<JourneyUpdateWithoutUserInput, JourneyUncheckedUpdateWithoutUserInput>;
    create: XOR<JourneyCreateWithoutUserInput, JourneyUncheckedCreateWithoutUserInput>;
  };

  export type JourneyUpdateWithWhereUniqueWithoutUserInput = {
    where: JourneyWhereUniqueInput;
    data: XOR<JourneyUpdateWithoutUserInput, JourneyUncheckedUpdateWithoutUserInput>;
  };

  export type JourneyUpdateManyWithWhereWithoutUserInput = {
    where: JourneyScalarWhereInput;
    data: XOR<JourneyUpdateManyMutationInput, JourneyUncheckedUpdateManyWithoutUserInput>;
  };

  export type JourneyScalarWhereInput = {
    AND?: JourneyScalarWhereInput | JourneyScalarWhereInput[];
    OR?: JourneyScalarWhereInput[];
    NOT?: JourneyScalarWhereInput | JourneyScalarWhereInput[];
    id?: StringFilter<"Journey"> | string;
    user_id?: StringFilter<"Journey"> | string;
    from_name?: StringFilter<"Journey"> | string;
    to_name?: StringFilter<"Journey"> | string;
    duration?: IntFilter<"Journey"> | number;
    distance?: FloatFilter<"Journey"> | number;
    risk_level?: StringFilter<"Journey"> | string;
    status?: StringFilter<"Journey"> | string;
    created_at?: DateTimeFilter<"Journey"> | Date | string;
  };

  export type ReportUpsertWithWhereUniqueWithoutUserInput = {
    where: ReportWhereUniqueInput;
    update: XOR<ReportUpdateWithoutUserInput, ReportUncheckedUpdateWithoutUserInput>;
    create: XOR<ReportCreateWithoutUserInput, ReportUncheckedCreateWithoutUserInput>;
  };

  export type ReportUpdateWithWhereUniqueWithoutUserInput = {
    where: ReportWhereUniqueInput;
    data: XOR<ReportUpdateWithoutUserInput, ReportUncheckedUpdateWithoutUserInput>;
  };

  export type ReportUpdateManyWithWhereWithoutUserInput = {
    where: ReportScalarWhereInput;
    data: XOR<ReportUpdateManyMutationInput, ReportUncheckedUpdateManyWithoutUserInput>;
  };

  export type ReportScalarWhereInput = {
    AND?: ReportScalarWhereInput | ReportScalarWhereInput[];
    OR?: ReportScalarWhereInput[];
    NOT?: ReportScalarWhereInput | ReportScalarWhereInput[];
    id?: StringFilter<"Report"> | string;
    user_id?: StringFilter<"Report"> | string;
    title?: StringFilter<"Report"> | string;
    location?: StringFilter<"Report"> | string;
    time_ago?: StringFilter<"Report"> | string;
    distance_away?: StringFilter<"Report"> | string;
    risk_level?: StringFilter<"Report"> | string;
    created_at?: DateTimeFilter<"Report"> | Date | string;
  };

  export type NotificationUpsertWithWhereUniqueWithoutUserInput = {
    where: NotificationWhereUniqueInput;
    update: XOR<NotificationUpdateWithoutUserInput, NotificationUncheckedUpdateWithoutUserInput>;
    create: XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput>;
  };

  export type NotificationUpdateWithWhereUniqueWithoutUserInput = {
    where: NotificationWhereUniqueInput;
    data: XOR<NotificationUpdateWithoutUserInput, NotificationUncheckedUpdateWithoutUserInput>;
  };

  export type NotificationUpdateManyWithWhereWithoutUserInput = {
    where: NotificationScalarWhereInput;
    data: XOR<NotificationUpdateManyMutationInput, NotificationUncheckedUpdateManyWithoutUserInput>;
  };

  export type NotificationScalarWhereInput = {
    AND?: NotificationScalarWhereInput | NotificationScalarWhereInput[];
    OR?: NotificationScalarWhereInput[];
    NOT?: NotificationScalarWhereInput | NotificationScalarWhereInput[];
    id?: StringFilter<"Notification"> | string;
    user_id?: StringFilter<"Notification"> | string;
    title?: StringFilter<"Notification"> | string;
    message?: StringFilter<"Notification"> | string;
    read?: BoolFilter<"Notification"> | boolean;
    created_at?: DateTimeFilter<"Notification"> | Date | string;
  };

  export type UserPreferenceUpsertWithoutUserInput = {
    update: XOR<
      UserPreferenceUpdateWithoutUserInput,
      UserPreferenceUncheckedUpdateWithoutUserInput
    >;
    create: XOR<
      UserPreferenceCreateWithoutUserInput,
      UserPreferenceUncheckedCreateWithoutUserInput
    >;
    where?: UserPreferenceWhereInput;
  };

  export type UserPreferenceUpdateToOneWithWhereWithoutUserInput = {
    where?: UserPreferenceWhereInput;
    data: XOR<UserPreferenceUpdateWithoutUserInput, UserPreferenceUncheckedUpdateWithoutUserInput>;
  };

  export type UserPreferenceUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    risk_alerts?: BoolFieldUpdateOperationsInput | boolean;
    silent_guardian?: BoolFieldUpdateOperationsInput | boolean;
    location_sharing?: BoolFieldUpdateOperationsInput | boolean;
  };

  export type UserPreferenceUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    risk_alerts?: BoolFieldUpdateOperationsInput | boolean;
    silent_guardian?: BoolFieldUpdateOperationsInput | boolean;
    location_sharing?: BoolFieldUpdateOperationsInput | boolean;
  };

  export type RideVerificationUpsertWithWhereUniqueWithoutUserInput = {
    where: RideVerificationWhereUniqueInput;
    update: XOR<
      RideVerificationUpdateWithoutUserInput,
      RideVerificationUncheckedUpdateWithoutUserInput
    >;
    create: XOR<
      RideVerificationCreateWithoutUserInput,
      RideVerificationUncheckedCreateWithoutUserInput
    >;
  };

  export type RideVerificationUpdateWithWhereUniqueWithoutUserInput = {
    where: RideVerificationWhereUniqueInput;
    data: XOR<
      RideVerificationUpdateWithoutUserInput,
      RideVerificationUncheckedUpdateWithoutUserInput
    >;
  };

  export type RideVerificationUpdateManyWithWhereWithoutUserInput = {
    where: RideVerificationScalarWhereInput;
    data: XOR<
      RideVerificationUpdateManyMutationInput,
      RideVerificationUncheckedUpdateManyWithoutUserInput
    >;
  };

  export type RideVerificationScalarWhereInput = {
    AND?: RideVerificationScalarWhereInput | RideVerificationScalarWhereInput[];
    OR?: RideVerificationScalarWhereInput[];
    NOT?: RideVerificationScalarWhereInput | RideVerificationScalarWhereInput[];
    id?: StringFilter<"RideVerification"> | string;
    user_id?: StringFilter<"RideVerification"> | string;
    vehicle_number?: StringFilter<"RideVerification"> | string;
    driver_name?: StringFilter<"RideVerification"> | string;
    ride_provider?: StringFilter<"RideVerification"> | string;
    verification_status?: StringFilter<"RideVerification"> | string;
    safety_score?: IntFilter<"RideVerification"> | number;
    verification_time?: DateTimeFilter<"RideVerification"> | Date | string;
    pickup_location?: StringNullableFilter<"RideVerification"> | string | null;
    destination?: StringNullableFilter<"RideVerification"> | string | null;
    created_at?: DateTimeFilter<"RideVerification"> | Date | string;
  };

  export type UserCreateWithoutLogin_historiesInput = {
    id?: string;
    full_name: string;
    email: string;
    phone: string;
    password_hash: string;
    emergency_contact_name?: string | null;
    emergency_contact_number?: string | null;
    profile_image?: string | null;
    safety_score?: number;
    created_at?: Date | string;
    updated_at?: Date | string;
    username?: string | null;
    dob?: string | null;
    gender?: string | null;
    address_location?: string | null;
    address_city?: string | null;
    address_state?: string | null;
    address_country?: string | null;
    address_pincode?: string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: string | null;
    medical_allergies?: string | null;
    medical_conditions?: string | null;
    medical_notes?: string | null;
    notif_journey_alerts?: boolean;
    notif_emergency_notifs?: boolean;
    notif_community_updates?: boolean;
    notif_email_notifications?: boolean;
    notif_sms_alerts?: boolean;
    notif_push_notifications?: boolean;
    priv_location_sharing?: boolean;
    priv_trusted_contacts?: boolean;
    priv_journey_history?: boolean;
    priv_anonymous_reports?: boolean;
    priv_profile_visibility?: boolean;
    membership?: string;
    last_password_change?: Date | string | null;
    journeys?: JourneyCreateNestedManyWithoutUserInput;
    reports?: ReportCreateNestedManyWithoutUserInput;
    notifications?: NotificationCreateNestedManyWithoutUserInput;
    preferences?: UserPreferenceCreateNestedOneWithoutUserInput;
    ride_verifications?: RideVerificationCreateNestedManyWithoutUserInput;
  };

  export type UserUncheckedCreateWithoutLogin_historiesInput = {
    id?: string;
    full_name: string;
    email: string;
    phone: string;
    password_hash: string;
    emergency_contact_name?: string | null;
    emergency_contact_number?: string | null;
    profile_image?: string | null;
    safety_score?: number;
    created_at?: Date | string;
    updated_at?: Date | string;
    username?: string | null;
    dob?: string | null;
    gender?: string | null;
    address_location?: string | null;
    address_city?: string | null;
    address_state?: string | null;
    address_country?: string | null;
    address_pincode?: string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: string | null;
    medical_allergies?: string | null;
    medical_conditions?: string | null;
    medical_notes?: string | null;
    notif_journey_alerts?: boolean;
    notif_emergency_notifs?: boolean;
    notif_community_updates?: boolean;
    notif_email_notifications?: boolean;
    notif_sms_alerts?: boolean;
    notif_push_notifications?: boolean;
    priv_location_sharing?: boolean;
    priv_trusted_contacts?: boolean;
    priv_journey_history?: boolean;
    priv_anonymous_reports?: boolean;
    priv_profile_visibility?: boolean;
    membership?: string;
    last_password_change?: Date | string | null;
    journeys?: JourneyUncheckedCreateNestedManyWithoutUserInput;
    reports?: ReportUncheckedCreateNestedManyWithoutUserInput;
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput;
    preferences?: UserPreferenceUncheckedCreateNestedOneWithoutUserInput;
    ride_verifications?: RideVerificationUncheckedCreateNestedManyWithoutUserInput;
  };

  export type UserCreateOrConnectWithoutLogin_historiesInput = {
    where: UserWhereUniqueInput;
    create: XOR<
      UserCreateWithoutLogin_historiesInput,
      UserUncheckedCreateWithoutLogin_historiesInput
    >;
  };

  export type UserUpsertWithoutLogin_historiesInput = {
    update: XOR<
      UserUpdateWithoutLogin_historiesInput,
      UserUncheckedUpdateWithoutLogin_historiesInput
    >;
    create: XOR<
      UserCreateWithoutLogin_historiesInput,
      UserUncheckedCreateWithoutLogin_historiesInput
    >;
    where?: UserWhereInput;
  };

  export type UserUpdateToOneWithWhereWithoutLogin_historiesInput = {
    where?: UserWhereInput;
    data: XOR<
      UserUpdateWithoutLogin_historiesInput,
      UserUncheckedUpdateWithoutLogin_historiesInput
    >;
  };

  export type UserUpdateWithoutLogin_historiesInput = {
    id?: StringFieldUpdateOperationsInput | string;
    full_name?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    phone?: StringFieldUpdateOperationsInput | string;
    password_hash?: StringFieldUpdateOperationsInput | string;
    emergency_contact_name?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contact_number?: NullableStringFieldUpdateOperationsInput | string | null;
    profile_image?: NullableStringFieldUpdateOperationsInput | string | null;
    safety_score?: IntFieldUpdateOperationsInput | number;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    username?: NullableStringFieldUpdateOperationsInput | string | null;
    dob?: NullableStringFieldUpdateOperationsInput | string | null;
    gender?: NullableStringFieldUpdateOperationsInput | string | null;
    address_location?: NullableStringFieldUpdateOperationsInput | string | null;
    address_city?: NullableStringFieldUpdateOperationsInput | string | null;
    address_state?: NullableStringFieldUpdateOperationsInput | string | null;
    address_country?: NullableStringFieldUpdateOperationsInput | string | null;
    address_pincode?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_allergies?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_conditions?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_notes?: NullableStringFieldUpdateOperationsInput | string | null;
    notif_journey_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_emergency_notifs?: BoolFieldUpdateOperationsInput | boolean;
    notif_community_updates?: BoolFieldUpdateOperationsInput | boolean;
    notif_email_notifications?: BoolFieldUpdateOperationsInput | boolean;
    notif_sms_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_push_notifications?: BoolFieldUpdateOperationsInput | boolean;
    priv_location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    priv_trusted_contacts?: BoolFieldUpdateOperationsInput | boolean;
    priv_journey_history?: BoolFieldUpdateOperationsInput | boolean;
    priv_anonymous_reports?: BoolFieldUpdateOperationsInput | boolean;
    priv_profile_visibility?: BoolFieldUpdateOperationsInput | boolean;
    membership?: StringFieldUpdateOperationsInput | string;
    last_password_change?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    journeys?: JourneyUpdateManyWithoutUserNestedInput;
    reports?: ReportUpdateManyWithoutUserNestedInput;
    notifications?: NotificationUpdateManyWithoutUserNestedInput;
    preferences?: UserPreferenceUpdateOneWithoutUserNestedInput;
    ride_verifications?: RideVerificationUpdateManyWithoutUserNestedInput;
  };

  export type UserUncheckedUpdateWithoutLogin_historiesInput = {
    id?: StringFieldUpdateOperationsInput | string;
    full_name?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    phone?: StringFieldUpdateOperationsInput | string;
    password_hash?: StringFieldUpdateOperationsInput | string;
    emergency_contact_name?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contact_number?: NullableStringFieldUpdateOperationsInput | string | null;
    profile_image?: NullableStringFieldUpdateOperationsInput | string | null;
    safety_score?: IntFieldUpdateOperationsInput | number;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    username?: NullableStringFieldUpdateOperationsInput | string | null;
    dob?: NullableStringFieldUpdateOperationsInput | string | null;
    gender?: NullableStringFieldUpdateOperationsInput | string | null;
    address_location?: NullableStringFieldUpdateOperationsInput | string | null;
    address_city?: NullableStringFieldUpdateOperationsInput | string | null;
    address_state?: NullableStringFieldUpdateOperationsInput | string | null;
    address_country?: NullableStringFieldUpdateOperationsInput | string | null;
    address_pincode?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_allergies?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_conditions?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_notes?: NullableStringFieldUpdateOperationsInput | string | null;
    notif_journey_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_emergency_notifs?: BoolFieldUpdateOperationsInput | boolean;
    notif_community_updates?: BoolFieldUpdateOperationsInput | boolean;
    notif_email_notifications?: BoolFieldUpdateOperationsInput | boolean;
    notif_sms_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_push_notifications?: BoolFieldUpdateOperationsInput | boolean;
    priv_location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    priv_trusted_contacts?: BoolFieldUpdateOperationsInput | boolean;
    priv_journey_history?: BoolFieldUpdateOperationsInput | boolean;
    priv_anonymous_reports?: BoolFieldUpdateOperationsInput | boolean;
    priv_profile_visibility?: BoolFieldUpdateOperationsInput | boolean;
    membership?: StringFieldUpdateOperationsInput | string;
    last_password_change?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    journeys?: JourneyUncheckedUpdateManyWithoutUserNestedInput;
    reports?: ReportUncheckedUpdateManyWithoutUserNestedInput;
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput;
    preferences?: UserPreferenceUncheckedUpdateOneWithoutUserNestedInput;
    ride_verifications?: RideVerificationUncheckedUpdateManyWithoutUserNestedInput;
  };

  export type UserCreateWithoutJourneysInput = {
    id?: string;
    full_name: string;
    email: string;
    phone: string;
    password_hash: string;
    emergency_contact_name?: string | null;
    emergency_contact_number?: string | null;
    profile_image?: string | null;
    safety_score?: number;
    created_at?: Date | string;
    updated_at?: Date | string;
    username?: string | null;
    dob?: string | null;
    gender?: string | null;
    address_location?: string | null;
    address_city?: string | null;
    address_state?: string | null;
    address_country?: string | null;
    address_pincode?: string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: string | null;
    medical_allergies?: string | null;
    medical_conditions?: string | null;
    medical_notes?: string | null;
    notif_journey_alerts?: boolean;
    notif_emergency_notifs?: boolean;
    notif_community_updates?: boolean;
    notif_email_notifications?: boolean;
    notif_sms_alerts?: boolean;
    notif_push_notifications?: boolean;
    priv_location_sharing?: boolean;
    priv_trusted_contacts?: boolean;
    priv_journey_history?: boolean;
    priv_anonymous_reports?: boolean;
    priv_profile_visibility?: boolean;
    membership?: string;
    last_password_change?: Date | string | null;
    login_histories?: LoginHistoryCreateNestedManyWithoutUserInput;
    reports?: ReportCreateNestedManyWithoutUserInput;
    notifications?: NotificationCreateNestedManyWithoutUserInput;
    preferences?: UserPreferenceCreateNestedOneWithoutUserInput;
    ride_verifications?: RideVerificationCreateNestedManyWithoutUserInput;
  };

  export type UserUncheckedCreateWithoutJourneysInput = {
    id?: string;
    full_name: string;
    email: string;
    phone: string;
    password_hash: string;
    emergency_contact_name?: string | null;
    emergency_contact_number?: string | null;
    profile_image?: string | null;
    safety_score?: number;
    created_at?: Date | string;
    updated_at?: Date | string;
    username?: string | null;
    dob?: string | null;
    gender?: string | null;
    address_location?: string | null;
    address_city?: string | null;
    address_state?: string | null;
    address_country?: string | null;
    address_pincode?: string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: string | null;
    medical_allergies?: string | null;
    medical_conditions?: string | null;
    medical_notes?: string | null;
    notif_journey_alerts?: boolean;
    notif_emergency_notifs?: boolean;
    notif_community_updates?: boolean;
    notif_email_notifications?: boolean;
    notif_sms_alerts?: boolean;
    notif_push_notifications?: boolean;
    priv_location_sharing?: boolean;
    priv_trusted_contacts?: boolean;
    priv_journey_history?: boolean;
    priv_anonymous_reports?: boolean;
    priv_profile_visibility?: boolean;
    membership?: string;
    last_password_change?: Date | string | null;
    login_histories?: LoginHistoryUncheckedCreateNestedManyWithoutUserInput;
    reports?: ReportUncheckedCreateNestedManyWithoutUserInput;
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput;
    preferences?: UserPreferenceUncheckedCreateNestedOneWithoutUserInput;
    ride_verifications?: RideVerificationUncheckedCreateNestedManyWithoutUserInput;
  };

  export type UserCreateOrConnectWithoutJourneysInput = {
    where: UserWhereUniqueInput;
    create: XOR<UserCreateWithoutJourneysInput, UserUncheckedCreateWithoutJourneysInput>;
  };

  export type UserUpsertWithoutJourneysInput = {
    update: XOR<UserUpdateWithoutJourneysInput, UserUncheckedUpdateWithoutJourneysInput>;
    create: XOR<UserCreateWithoutJourneysInput, UserUncheckedCreateWithoutJourneysInput>;
    where?: UserWhereInput;
  };

  export type UserUpdateToOneWithWhereWithoutJourneysInput = {
    where?: UserWhereInput;
    data: XOR<UserUpdateWithoutJourneysInput, UserUncheckedUpdateWithoutJourneysInput>;
  };

  export type UserUpdateWithoutJourneysInput = {
    id?: StringFieldUpdateOperationsInput | string;
    full_name?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    phone?: StringFieldUpdateOperationsInput | string;
    password_hash?: StringFieldUpdateOperationsInput | string;
    emergency_contact_name?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contact_number?: NullableStringFieldUpdateOperationsInput | string | null;
    profile_image?: NullableStringFieldUpdateOperationsInput | string | null;
    safety_score?: IntFieldUpdateOperationsInput | number;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    username?: NullableStringFieldUpdateOperationsInput | string | null;
    dob?: NullableStringFieldUpdateOperationsInput | string | null;
    gender?: NullableStringFieldUpdateOperationsInput | string | null;
    address_location?: NullableStringFieldUpdateOperationsInput | string | null;
    address_city?: NullableStringFieldUpdateOperationsInput | string | null;
    address_state?: NullableStringFieldUpdateOperationsInput | string | null;
    address_country?: NullableStringFieldUpdateOperationsInput | string | null;
    address_pincode?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_allergies?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_conditions?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_notes?: NullableStringFieldUpdateOperationsInput | string | null;
    notif_journey_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_emergency_notifs?: BoolFieldUpdateOperationsInput | boolean;
    notif_community_updates?: BoolFieldUpdateOperationsInput | boolean;
    notif_email_notifications?: BoolFieldUpdateOperationsInput | boolean;
    notif_sms_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_push_notifications?: BoolFieldUpdateOperationsInput | boolean;
    priv_location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    priv_trusted_contacts?: BoolFieldUpdateOperationsInput | boolean;
    priv_journey_history?: BoolFieldUpdateOperationsInput | boolean;
    priv_anonymous_reports?: BoolFieldUpdateOperationsInput | boolean;
    priv_profile_visibility?: BoolFieldUpdateOperationsInput | boolean;
    membership?: StringFieldUpdateOperationsInput | string;
    last_password_change?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    login_histories?: LoginHistoryUpdateManyWithoutUserNestedInput;
    reports?: ReportUpdateManyWithoutUserNestedInput;
    notifications?: NotificationUpdateManyWithoutUserNestedInput;
    preferences?: UserPreferenceUpdateOneWithoutUserNestedInput;
    ride_verifications?: RideVerificationUpdateManyWithoutUserNestedInput;
  };

  export type UserUncheckedUpdateWithoutJourneysInput = {
    id?: StringFieldUpdateOperationsInput | string;
    full_name?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    phone?: StringFieldUpdateOperationsInput | string;
    password_hash?: StringFieldUpdateOperationsInput | string;
    emergency_contact_name?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contact_number?: NullableStringFieldUpdateOperationsInput | string | null;
    profile_image?: NullableStringFieldUpdateOperationsInput | string | null;
    safety_score?: IntFieldUpdateOperationsInput | number;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    username?: NullableStringFieldUpdateOperationsInput | string | null;
    dob?: NullableStringFieldUpdateOperationsInput | string | null;
    gender?: NullableStringFieldUpdateOperationsInput | string | null;
    address_location?: NullableStringFieldUpdateOperationsInput | string | null;
    address_city?: NullableStringFieldUpdateOperationsInput | string | null;
    address_state?: NullableStringFieldUpdateOperationsInput | string | null;
    address_country?: NullableStringFieldUpdateOperationsInput | string | null;
    address_pincode?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_allergies?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_conditions?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_notes?: NullableStringFieldUpdateOperationsInput | string | null;
    notif_journey_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_emergency_notifs?: BoolFieldUpdateOperationsInput | boolean;
    notif_community_updates?: BoolFieldUpdateOperationsInput | boolean;
    notif_email_notifications?: BoolFieldUpdateOperationsInput | boolean;
    notif_sms_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_push_notifications?: BoolFieldUpdateOperationsInput | boolean;
    priv_location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    priv_trusted_contacts?: BoolFieldUpdateOperationsInput | boolean;
    priv_journey_history?: BoolFieldUpdateOperationsInput | boolean;
    priv_anonymous_reports?: BoolFieldUpdateOperationsInput | boolean;
    priv_profile_visibility?: BoolFieldUpdateOperationsInput | boolean;
    membership?: StringFieldUpdateOperationsInput | string;
    last_password_change?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    login_histories?: LoginHistoryUncheckedUpdateManyWithoutUserNestedInput;
    reports?: ReportUncheckedUpdateManyWithoutUserNestedInput;
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput;
    preferences?: UserPreferenceUncheckedUpdateOneWithoutUserNestedInput;
    ride_verifications?: RideVerificationUncheckedUpdateManyWithoutUserNestedInput;
  };

  export type UserCreateWithoutReportsInput = {
    id?: string;
    full_name: string;
    email: string;
    phone: string;
    password_hash: string;
    emergency_contact_name?: string | null;
    emergency_contact_number?: string | null;
    profile_image?: string | null;
    safety_score?: number;
    created_at?: Date | string;
    updated_at?: Date | string;
    username?: string | null;
    dob?: string | null;
    gender?: string | null;
    address_location?: string | null;
    address_city?: string | null;
    address_state?: string | null;
    address_country?: string | null;
    address_pincode?: string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: string | null;
    medical_allergies?: string | null;
    medical_conditions?: string | null;
    medical_notes?: string | null;
    notif_journey_alerts?: boolean;
    notif_emergency_notifs?: boolean;
    notif_community_updates?: boolean;
    notif_email_notifications?: boolean;
    notif_sms_alerts?: boolean;
    notif_push_notifications?: boolean;
    priv_location_sharing?: boolean;
    priv_trusted_contacts?: boolean;
    priv_journey_history?: boolean;
    priv_anonymous_reports?: boolean;
    priv_profile_visibility?: boolean;
    membership?: string;
    last_password_change?: Date | string | null;
    login_histories?: LoginHistoryCreateNestedManyWithoutUserInput;
    journeys?: JourneyCreateNestedManyWithoutUserInput;
    notifications?: NotificationCreateNestedManyWithoutUserInput;
    preferences?: UserPreferenceCreateNestedOneWithoutUserInput;
    ride_verifications?: RideVerificationCreateNestedManyWithoutUserInput;
  };

  export type UserUncheckedCreateWithoutReportsInput = {
    id?: string;
    full_name: string;
    email: string;
    phone: string;
    password_hash: string;
    emergency_contact_name?: string | null;
    emergency_contact_number?: string | null;
    profile_image?: string | null;
    safety_score?: number;
    created_at?: Date | string;
    updated_at?: Date | string;
    username?: string | null;
    dob?: string | null;
    gender?: string | null;
    address_location?: string | null;
    address_city?: string | null;
    address_state?: string | null;
    address_country?: string | null;
    address_pincode?: string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: string | null;
    medical_allergies?: string | null;
    medical_conditions?: string | null;
    medical_notes?: string | null;
    notif_journey_alerts?: boolean;
    notif_emergency_notifs?: boolean;
    notif_community_updates?: boolean;
    notif_email_notifications?: boolean;
    notif_sms_alerts?: boolean;
    notif_push_notifications?: boolean;
    priv_location_sharing?: boolean;
    priv_trusted_contacts?: boolean;
    priv_journey_history?: boolean;
    priv_anonymous_reports?: boolean;
    priv_profile_visibility?: boolean;
    membership?: string;
    last_password_change?: Date | string | null;
    login_histories?: LoginHistoryUncheckedCreateNestedManyWithoutUserInput;
    journeys?: JourneyUncheckedCreateNestedManyWithoutUserInput;
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput;
    preferences?: UserPreferenceUncheckedCreateNestedOneWithoutUserInput;
    ride_verifications?: RideVerificationUncheckedCreateNestedManyWithoutUserInput;
  };

  export type UserCreateOrConnectWithoutReportsInput = {
    where: UserWhereUniqueInput;
    create: XOR<UserCreateWithoutReportsInput, UserUncheckedCreateWithoutReportsInput>;
  };

  export type UserUpsertWithoutReportsInput = {
    update: XOR<UserUpdateWithoutReportsInput, UserUncheckedUpdateWithoutReportsInput>;
    create: XOR<UserCreateWithoutReportsInput, UserUncheckedCreateWithoutReportsInput>;
    where?: UserWhereInput;
  };

  export type UserUpdateToOneWithWhereWithoutReportsInput = {
    where?: UserWhereInput;
    data: XOR<UserUpdateWithoutReportsInput, UserUncheckedUpdateWithoutReportsInput>;
  };

  export type UserUpdateWithoutReportsInput = {
    id?: StringFieldUpdateOperationsInput | string;
    full_name?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    phone?: StringFieldUpdateOperationsInput | string;
    password_hash?: StringFieldUpdateOperationsInput | string;
    emergency_contact_name?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contact_number?: NullableStringFieldUpdateOperationsInput | string | null;
    profile_image?: NullableStringFieldUpdateOperationsInput | string | null;
    safety_score?: IntFieldUpdateOperationsInput | number;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    username?: NullableStringFieldUpdateOperationsInput | string | null;
    dob?: NullableStringFieldUpdateOperationsInput | string | null;
    gender?: NullableStringFieldUpdateOperationsInput | string | null;
    address_location?: NullableStringFieldUpdateOperationsInput | string | null;
    address_city?: NullableStringFieldUpdateOperationsInput | string | null;
    address_state?: NullableStringFieldUpdateOperationsInput | string | null;
    address_country?: NullableStringFieldUpdateOperationsInput | string | null;
    address_pincode?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_allergies?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_conditions?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_notes?: NullableStringFieldUpdateOperationsInput | string | null;
    notif_journey_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_emergency_notifs?: BoolFieldUpdateOperationsInput | boolean;
    notif_community_updates?: BoolFieldUpdateOperationsInput | boolean;
    notif_email_notifications?: BoolFieldUpdateOperationsInput | boolean;
    notif_sms_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_push_notifications?: BoolFieldUpdateOperationsInput | boolean;
    priv_location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    priv_trusted_contacts?: BoolFieldUpdateOperationsInput | boolean;
    priv_journey_history?: BoolFieldUpdateOperationsInput | boolean;
    priv_anonymous_reports?: BoolFieldUpdateOperationsInput | boolean;
    priv_profile_visibility?: BoolFieldUpdateOperationsInput | boolean;
    membership?: StringFieldUpdateOperationsInput | string;
    last_password_change?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    login_histories?: LoginHistoryUpdateManyWithoutUserNestedInput;
    journeys?: JourneyUpdateManyWithoutUserNestedInput;
    notifications?: NotificationUpdateManyWithoutUserNestedInput;
    preferences?: UserPreferenceUpdateOneWithoutUserNestedInput;
    ride_verifications?: RideVerificationUpdateManyWithoutUserNestedInput;
  };

  export type UserUncheckedUpdateWithoutReportsInput = {
    id?: StringFieldUpdateOperationsInput | string;
    full_name?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    phone?: StringFieldUpdateOperationsInput | string;
    password_hash?: StringFieldUpdateOperationsInput | string;
    emergency_contact_name?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contact_number?: NullableStringFieldUpdateOperationsInput | string | null;
    profile_image?: NullableStringFieldUpdateOperationsInput | string | null;
    safety_score?: IntFieldUpdateOperationsInput | number;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    username?: NullableStringFieldUpdateOperationsInput | string | null;
    dob?: NullableStringFieldUpdateOperationsInput | string | null;
    gender?: NullableStringFieldUpdateOperationsInput | string | null;
    address_location?: NullableStringFieldUpdateOperationsInput | string | null;
    address_city?: NullableStringFieldUpdateOperationsInput | string | null;
    address_state?: NullableStringFieldUpdateOperationsInput | string | null;
    address_country?: NullableStringFieldUpdateOperationsInput | string | null;
    address_pincode?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_allergies?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_conditions?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_notes?: NullableStringFieldUpdateOperationsInput | string | null;
    notif_journey_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_emergency_notifs?: BoolFieldUpdateOperationsInput | boolean;
    notif_community_updates?: BoolFieldUpdateOperationsInput | boolean;
    notif_email_notifications?: BoolFieldUpdateOperationsInput | boolean;
    notif_sms_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_push_notifications?: BoolFieldUpdateOperationsInput | boolean;
    priv_location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    priv_trusted_contacts?: BoolFieldUpdateOperationsInput | boolean;
    priv_journey_history?: BoolFieldUpdateOperationsInput | boolean;
    priv_anonymous_reports?: BoolFieldUpdateOperationsInput | boolean;
    priv_profile_visibility?: BoolFieldUpdateOperationsInput | boolean;
    membership?: StringFieldUpdateOperationsInput | string;
    last_password_change?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    login_histories?: LoginHistoryUncheckedUpdateManyWithoutUserNestedInput;
    journeys?: JourneyUncheckedUpdateManyWithoutUserNestedInput;
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput;
    preferences?: UserPreferenceUncheckedUpdateOneWithoutUserNestedInput;
    ride_verifications?: RideVerificationUncheckedUpdateManyWithoutUserNestedInput;
  };

  export type UserCreateWithoutNotificationsInput = {
    id?: string;
    full_name: string;
    email: string;
    phone: string;
    password_hash: string;
    emergency_contact_name?: string | null;
    emergency_contact_number?: string | null;
    profile_image?: string | null;
    safety_score?: number;
    created_at?: Date | string;
    updated_at?: Date | string;
    username?: string | null;
    dob?: string | null;
    gender?: string | null;
    address_location?: string | null;
    address_city?: string | null;
    address_state?: string | null;
    address_country?: string | null;
    address_pincode?: string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: string | null;
    medical_allergies?: string | null;
    medical_conditions?: string | null;
    medical_notes?: string | null;
    notif_journey_alerts?: boolean;
    notif_emergency_notifs?: boolean;
    notif_community_updates?: boolean;
    notif_email_notifications?: boolean;
    notif_sms_alerts?: boolean;
    notif_push_notifications?: boolean;
    priv_location_sharing?: boolean;
    priv_trusted_contacts?: boolean;
    priv_journey_history?: boolean;
    priv_anonymous_reports?: boolean;
    priv_profile_visibility?: boolean;
    membership?: string;
    last_password_change?: Date | string | null;
    login_histories?: LoginHistoryCreateNestedManyWithoutUserInput;
    journeys?: JourneyCreateNestedManyWithoutUserInput;
    reports?: ReportCreateNestedManyWithoutUserInput;
    preferences?: UserPreferenceCreateNestedOneWithoutUserInput;
    ride_verifications?: RideVerificationCreateNestedManyWithoutUserInput;
  };

  export type UserUncheckedCreateWithoutNotificationsInput = {
    id?: string;
    full_name: string;
    email: string;
    phone: string;
    password_hash: string;
    emergency_contact_name?: string | null;
    emergency_contact_number?: string | null;
    profile_image?: string | null;
    safety_score?: number;
    created_at?: Date | string;
    updated_at?: Date | string;
    username?: string | null;
    dob?: string | null;
    gender?: string | null;
    address_location?: string | null;
    address_city?: string | null;
    address_state?: string | null;
    address_country?: string | null;
    address_pincode?: string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: string | null;
    medical_allergies?: string | null;
    medical_conditions?: string | null;
    medical_notes?: string | null;
    notif_journey_alerts?: boolean;
    notif_emergency_notifs?: boolean;
    notif_community_updates?: boolean;
    notif_email_notifications?: boolean;
    notif_sms_alerts?: boolean;
    notif_push_notifications?: boolean;
    priv_location_sharing?: boolean;
    priv_trusted_contacts?: boolean;
    priv_journey_history?: boolean;
    priv_anonymous_reports?: boolean;
    priv_profile_visibility?: boolean;
    membership?: string;
    last_password_change?: Date | string | null;
    login_histories?: LoginHistoryUncheckedCreateNestedManyWithoutUserInput;
    journeys?: JourneyUncheckedCreateNestedManyWithoutUserInput;
    reports?: ReportUncheckedCreateNestedManyWithoutUserInput;
    preferences?: UserPreferenceUncheckedCreateNestedOneWithoutUserInput;
    ride_verifications?: RideVerificationUncheckedCreateNestedManyWithoutUserInput;
  };

  export type UserCreateOrConnectWithoutNotificationsInput = {
    where: UserWhereUniqueInput;
    create: XOR<UserCreateWithoutNotificationsInput, UserUncheckedCreateWithoutNotificationsInput>;
  };

  export type UserUpsertWithoutNotificationsInput = {
    update: XOR<UserUpdateWithoutNotificationsInput, UserUncheckedUpdateWithoutNotificationsInput>;
    create: XOR<UserCreateWithoutNotificationsInput, UserUncheckedCreateWithoutNotificationsInput>;
    where?: UserWhereInput;
  };

  export type UserUpdateToOneWithWhereWithoutNotificationsInput = {
    where?: UserWhereInput;
    data: XOR<UserUpdateWithoutNotificationsInput, UserUncheckedUpdateWithoutNotificationsInput>;
  };

  export type UserUpdateWithoutNotificationsInput = {
    id?: StringFieldUpdateOperationsInput | string;
    full_name?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    phone?: StringFieldUpdateOperationsInput | string;
    password_hash?: StringFieldUpdateOperationsInput | string;
    emergency_contact_name?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contact_number?: NullableStringFieldUpdateOperationsInput | string | null;
    profile_image?: NullableStringFieldUpdateOperationsInput | string | null;
    safety_score?: IntFieldUpdateOperationsInput | number;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    username?: NullableStringFieldUpdateOperationsInput | string | null;
    dob?: NullableStringFieldUpdateOperationsInput | string | null;
    gender?: NullableStringFieldUpdateOperationsInput | string | null;
    address_location?: NullableStringFieldUpdateOperationsInput | string | null;
    address_city?: NullableStringFieldUpdateOperationsInput | string | null;
    address_state?: NullableStringFieldUpdateOperationsInput | string | null;
    address_country?: NullableStringFieldUpdateOperationsInput | string | null;
    address_pincode?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_allergies?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_conditions?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_notes?: NullableStringFieldUpdateOperationsInput | string | null;
    notif_journey_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_emergency_notifs?: BoolFieldUpdateOperationsInput | boolean;
    notif_community_updates?: BoolFieldUpdateOperationsInput | boolean;
    notif_email_notifications?: BoolFieldUpdateOperationsInput | boolean;
    notif_sms_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_push_notifications?: BoolFieldUpdateOperationsInput | boolean;
    priv_location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    priv_trusted_contacts?: BoolFieldUpdateOperationsInput | boolean;
    priv_journey_history?: BoolFieldUpdateOperationsInput | boolean;
    priv_anonymous_reports?: BoolFieldUpdateOperationsInput | boolean;
    priv_profile_visibility?: BoolFieldUpdateOperationsInput | boolean;
    membership?: StringFieldUpdateOperationsInput | string;
    last_password_change?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    login_histories?: LoginHistoryUpdateManyWithoutUserNestedInput;
    journeys?: JourneyUpdateManyWithoutUserNestedInput;
    reports?: ReportUpdateManyWithoutUserNestedInput;
    preferences?: UserPreferenceUpdateOneWithoutUserNestedInput;
    ride_verifications?: RideVerificationUpdateManyWithoutUserNestedInput;
  };

  export type UserUncheckedUpdateWithoutNotificationsInput = {
    id?: StringFieldUpdateOperationsInput | string;
    full_name?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    phone?: StringFieldUpdateOperationsInput | string;
    password_hash?: StringFieldUpdateOperationsInput | string;
    emergency_contact_name?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contact_number?: NullableStringFieldUpdateOperationsInput | string | null;
    profile_image?: NullableStringFieldUpdateOperationsInput | string | null;
    safety_score?: IntFieldUpdateOperationsInput | number;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    username?: NullableStringFieldUpdateOperationsInput | string | null;
    dob?: NullableStringFieldUpdateOperationsInput | string | null;
    gender?: NullableStringFieldUpdateOperationsInput | string | null;
    address_location?: NullableStringFieldUpdateOperationsInput | string | null;
    address_city?: NullableStringFieldUpdateOperationsInput | string | null;
    address_state?: NullableStringFieldUpdateOperationsInput | string | null;
    address_country?: NullableStringFieldUpdateOperationsInput | string | null;
    address_pincode?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_allergies?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_conditions?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_notes?: NullableStringFieldUpdateOperationsInput | string | null;
    notif_journey_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_emergency_notifs?: BoolFieldUpdateOperationsInput | boolean;
    notif_community_updates?: BoolFieldUpdateOperationsInput | boolean;
    notif_email_notifications?: BoolFieldUpdateOperationsInput | boolean;
    notif_sms_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_push_notifications?: BoolFieldUpdateOperationsInput | boolean;
    priv_location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    priv_trusted_contacts?: BoolFieldUpdateOperationsInput | boolean;
    priv_journey_history?: BoolFieldUpdateOperationsInput | boolean;
    priv_anonymous_reports?: BoolFieldUpdateOperationsInput | boolean;
    priv_profile_visibility?: BoolFieldUpdateOperationsInput | boolean;
    membership?: StringFieldUpdateOperationsInput | string;
    last_password_change?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    login_histories?: LoginHistoryUncheckedUpdateManyWithoutUserNestedInput;
    journeys?: JourneyUncheckedUpdateManyWithoutUserNestedInput;
    reports?: ReportUncheckedUpdateManyWithoutUserNestedInput;
    preferences?: UserPreferenceUncheckedUpdateOneWithoutUserNestedInput;
    ride_verifications?: RideVerificationUncheckedUpdateManyWithoutUserNestedInput;
  };

  export type UserCreateWithoutPreferencesInput = {
    id?: string;
    full_name: string;
    email: string;
    phone: string;
    password_hash: string;
    emergency_contact_name?: string | null;
    emergency_contact_number?: string | null;
    profile_image?: string | null;
    safety_score?: number;
    created_at?: Date | string;
    updated_at?: Date | string;
    username?: string | null;
    dob?: string | null;
    gender?: string | null;
    address_location?: string | null;
    address_city?: string | null;
    address_state?: string | null;
    address_country?: string | null;
    address_pincode?: string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: string | null;
    medical_allergies?: string | null;
    medical_conditions?: string | null;
    medical_notes?: string | null;
    notif_journey_alerts?: boolean;
    notif_emergency_notifs?: boolean;
    notif_community_updates?: boolean;
    notif_email_notifications?: boolean;
    notif_sms_alerts?: boolean;
    notif_push_notifications?: boolean;
    priv_location_sharing?: boolean;
    priv_trusted_contacts?: boolean;
    priv_journey_history?: boolean;
    priv_anonymous_reports?: boolean;
    priv_profile_visibility?: boolean;
    membership?: string;
    last_password_change?: Date | string | null;
    login_histories?: LoginHistoryCreateNestedManyWithoutUserInput;
    journeys?: JourneyCreateNestedManyWithoutUserInput;
    reports?: ReportCreateNestedManyWithoutUserInput;
    notifications?: NotificationCreateNestedManyWithoutUserInput;
    ride_verifications?: RideVerificationCreateNestedManyWithoutUserInput;
  };

  export type UserUncheckedCreateWithoutPreferencesInput = {
    id?: string;
    full_name: string;
    email: string;
    phone: string;
    password_hash: string;
    emergency_contact_name?: string | null;
    emergency_contact_number?: string | null;
    profile_image?: string | null;
    safety_score?: number;
    created_at?: Date | string;
    updated_at?: Date | string;
    username?: string | null;
    dob?: string | null;
    gender?: string | null;
    address_location?: string | null;
    address_city?: string | null;
    address_state?: string | null;
    address_country?: string | null;
    address_pincode?: string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: string | null;
    medical_allergies?: string | null;
    medical_conditions?: string | null;
    medical_notes?: string | null;
    notif_journey_alerts?: boolean;
    notif_emergency_notifs?: boolean;
    notif_community_updates?: boolean;
    notif_email_notifications?: boolean;
    notif_sms_alerts?: boolean;
    notif_push_notifications?: boolean;
    priv_location_sharing?: boolean;
    priv_trusted_contacts?: boolean;
    priv_journey_history?: boolean;
    priv_anonymous_reports?: boolean;
    priv_profile_visibility?: boolean;
    membership?: string;
    last_password_change?: Date | string | null;
    login_histories?: LoginHistoryUncheckedCreateNestedManyWithoutUserInput;
    journeys?: JourneyUncheckedCreateNestedManyWithoutUserInput;
    reports?: ReportUncheckedCreateNestedManyWithoutUserInput;
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput;
    ride_verifications?: RideVerificationUncheckedCreateNestedManyWithoutUserInput;
  };

  export type UserCreateOrConnectWithoutPreferencesInput = {
    where: UserWhereUniqueInput;
    create: XOR<UserCreateWithoutPreferencesInput, UserUncheckedCreateWithoutPreferencesInput>;
  };

  export type UserUpsertWithoutPreferencesInput = {
    update: XOR<UserUpdateWithoutPreferencesInput, UserUncheckedUpdateWithoutPreferencesInput>;
    create: XOR<UserCreateWithoutPreferencesInput, UserUncheckedCreateWithoutPreferencesInput>;
    where?: UserWhereInput;
  };

  export type UserUpdateToOneWithWhereWithoutPreferencesInput = {
    where?: UserWhereInput;
    data: XOR<UserUpdateWithoutPreferencesInput, UserUncheckedUpdateWithoutPreferencesInput>;
  };

  export type UserUpdateWithoutPreferencesInput = {
    id?: StringFieldUpdateOperationsInput | string;
    full_name?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    phone?: StringFieldUpdateOperationsInput | string;
    password_hash?: StringFieldUpdateOperationsInput | string;
    emergency_contact_name?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contact_number?: NullableStringFieldUpdateOperationsInput | string | null;
    profile_image?: NullableStringFieldUpdateOperationsInput | string | null;
    safety_score?: IntFieldUpdateOperationsInput | number;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    username?: NullableStringFieldUpdateOperationsInput | string | null;
    dob?: NullableStringFieldUpdateOperationsInput | string | null;
    gender?: NullableStringFieldUpdateOperationsInput | string | null;
    address_location?: NullableStringFieldUpdateOperationsInput | string | null;
    address_city?: NullableStringFieldUpdateOperationsInput | string | null;
    address_state?: NullableStringFieldUpdateOperationsInput | string | null;
    address_country?: NullableStringFieldUpdateOperationsInput | string | null;
    address_pincode?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_allergies?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_conditions?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_notes?: NullableStringFieldUpdateOperationsInput | string | null;
    notif_journey_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_emergency_notifs?: BoolFieldUpdateOperationsInput | boolean;
    notif_community_updates?: BoolFieldUpdateOperationsInput | boolean;
    notif_email_notifications?: BoolFieldUpdateOperationsInput | boolean;
    notif_sms_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_push_notifications?: BoolFieldUpdateOperationsInput | boolean;
    priv_location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    priv_trusted_contacts?: BoolFieldUpdateOperationsInput | boolean;
    priv_journey_history?: BoolFieldUpdateOperationsInput | boolean;
    priv_anonymous_reports?: BoolFieldUpdateOperationsInput | boolean;
    priv_profile_visibility?: BoolFieldUpdateOperationsInput | boolean;
    membership?: StringFieldUpdateOperationsInput | string;
    last_password_change?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    login_histories?: LoginHistoryUpdateManyWithoutUserNestedInput;
    journeys?: JourneyUpdateManyWithoutUserNestedInput;
    reports?: ReportUpdateManyWithoutUserNestedInput;
    notifications?: NotificationUpdateManyWithoutUserNestedInput;
    ride_verifications?: RideVerificationUpdateManyWithoutUserNestedInput;
  };

  export type UserUncheckedUpdateWithoutPreferencesInput = {
    id?: StringFieldUpdateOperationsInput | string;
    full_name?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    phone?: StringFieldUpdateOperationsInput | string;
    password_hash?: StringFieldUpdateOperationsInput | string;
    emergency_contact_name?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contact_number?: NullableStringFieldUpdateOperationsInput | string | null;
    profile_image?: NullableStringFieldUpdateOperationsInput | string | null;
    safety_score?: IntFieldUpdateOperationsInput | number;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    username?: NullableStringFieldUpdateOperationsInput | string | null;
    dob?: NullableStringFieldUpdateOperationsInput | string | null;
    gender?: NullableStringFieldUpdateOperationsInput | string | null;
    address_location?: NullableStringFieldUpdateOperationsInput | string | null;
    address_city?: NullableStringFieldUpdateOperationsInput | string | null;
    address_state?: NullableStringFieldUpdateOperationsInput | string | null;
    address_country?: NullableStringFieldUpdateOperationsInput | string | null;
    address_pincode?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_allergies?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_conditions?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_notes?: NullableStringFieldUpdateOperationsInput | string | null;
    notif_journey_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_emergency_notifs?: BoolFieldUpdateOperationsInput | boolean;
    notif_community_updates?: BoolFieldUpdateOperationsInput | boolean;
    notif_email_notifications?: BoolFieldUpdateOperationsInput | boolean;
    notif_sms_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_push_notifications?: BoolFieldUpdateOperationsInput | boolean;
    priv_location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    priv_trusted_contacts?: BoolFieldUpdateOperationsInput | boolean;
    priv_journey_history?: BoolFieldUpdateOperationsInput | boolean;
    priv_anonymous_reports?: BoolFieldUpdateOperationsInput | boolean;
    priv_profile_visibility?: BoolFieldUpdateOperationsInput | boolean;
    membership?: StringFieldUpdateOperationsInput | string;
    last_password_change?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    login_histories?: LoginHistoryUncheckedUpdateManyWithoutUserNestedInput;
    journeys?: JourneyUncheckedUpdateManyWithoutUserNestedInput;
    reports?: ReportUncheckedUpdateManyWithoutUserNestedInput;
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput;
    ride_verifications?: RideVerificationUncheckedUpdateManyWithoutUserNestedInput;
  };

  export type UserCreateWithoutRide_verificationsInput = {
    id?: string;
    full_name: string;
    email: string;
    phone: string;
    password_hash: string;
    emergency_contact_name?: string | null;
    emergency_contact_number?: string | null;
    profile_image?: string | null;
    safety_score?: number;
    created_at?: Date | string;
    updated_at?: Date | string;
    username?: string | null;
    dob?: string | null;
    gender?: string | null;
    address_location?: string | null;
    address_city?: string | null;
    address_state?: string | null;
    address_country?: string | null;
    address_pincode?: string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: string | null;
    medical_allergies?: string | null;
    medical_conditions?: string | null;
    medical_notes?: string | null;
    notif_journey_alerts?: boolean;
    notif_emergency_notifs?: boolean;
    notif_community_updates?: boolean;
    notif_email_notifications?: boolean;
    notif_sms_alerts?: boolean;
    notif_push_notifications?: boolean;
    priv_location_sharing?: boolean;
    priv_trusted_contacts?: boolean;
    priv_journey_history?: boolean;
    priv_anonymous_reports?: boolean;
    priv_profile_visibility?: boolean;
    membership?: string;
    last_password_change?: Date | string | null;
    login_histories?: LoginHistoryCreateNestedManyWithoutUserInput;
    journeys?: JourneyCreateNestedManyWithoutUserInput;
    reports?: ReportCreateNestedManyWithoutUserInput;
    notifications?: NotificationCreateNestedManyWithoutUserInput;
    preferences?: UserPreferenceCreateNestedOneWithoutUserInput;
  };

  export type UserUncheckedCreateWithoutRide_verificationsInput = {
    id?: string;
    full_name: string;
    email: string;
    phone: string;
    password_hash: string;
    emergency_contact_name?: string | null;
    emergency_contact_number?: string | null;
    profile_image?: string | null;
    safety_score?: number;
    created_at?: Date | string;
    updated_at?: Date | string;
    username?: string | null;
    dob?: string | null;
    gender?: string | null;
    address_location?: string | null;
    address_city?: string | null;
    address_state?: string | null;
    address_country?: string | null;
    address_pincode?: string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: string | null;
    medical_allergies?: string | null;
    medical_conditions?: string | null;
    medical_notes?: string | null;
    notif_journey_alerts?: boolean;
    notif_emergency_notifs?: boolean;
    notif_community_updates?: boolean;
    notif_email_notifications?: boolean;
    notif_sms_alerts?: boolean;
    notif_push_notifications?: boolean;
    priv_location_sharing?: boolean;
    priv_trusted_contacts?: boolean;
    priv_journey_history?: boolean;
    priv_anonymous_reports?: boolean;
    priv_profile_visibility?: boolean;
    membership?: string;
    last_password_change?: Date | string | null;
    login_histories?: LoginHistoryUncheckedCreateNestedManyWithoutUserInput;
    journeys?: JourneyUncheckedCreateNestedManyWithoutUserInput;
    reports?: ReportUncheckedCreateNestedManyWithoutUserInput;
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput;
    preferences?: UserPreferenceUncheckedCreateNestedOneWithoutUserInput;
  };

  export type UserCreateOrConnectWithoutRide_verificationsInput = {
    where: UserWhereUniqueInput;
    create: XOR<
      UserCreateWithoutRide_verificationsInput,
      UserUncheckedCreateWithoutRide_verificationsInput
    >;
  };

  export type UserUpsertWithoutRide_verificationsInput = {
    update: XOR<
      UserUpdateWithoutRide_verificationsInput,
      UserUncheckedUpdateWithoutRide_verificationsInput
    >;
    create: XOR<
      UserCreateWithoutRide_verificationsInput,
      UserUncheckedCreateWithoutRide_verificationsInput
    >;
    where?: UserWhereInput;
  };

  export type UserUpdateToOneWithWhereWithoutRide_verificationsInput = {
    where?: UserWhereInput;
    data: XOR<
      UserUpdateWithoutRide_verificationsInput,
      UserUncheckedUpdateWithoutRide_verificationsInput
    >;
  };

  export type UserUpdateWithoutRide_verificationsInput = {
    id?: StringFieldUpdateOperationsInput | string;
    full_name?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    phone?: StringFieldUpdateOperationsInput | string;
    password_hash?: StringFieldUpdateOperationsInput | string;
    emergency_contact_name?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contact_number?: NullableStringFieldUpdateOperationsInput | string | null;
    profile_image?: NullableStringFieldUpdateOperationsInput | string | null;
    safety_score?: IntFieldUpdateOperationsInput | number;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    username?: NullableStringFieldUpdateOperationsInput | string | null;
    dob?: NullableStringFieldUpdateOperationsInput | string | null;
    gender?: NullableStringFieldUpdateOperationsInput | string | null;
    address_location?: NullableStringFieldUpdateOperationsInput | string | null;
    address_city?: NullableStringFieldUpdateOperationsInput | string | null;
    address_state?: NullableStringFieldUpdateOperationsInput | string | null;
    address_country?: NullableStringFieldUpdateOperationsInput | string | null;
    address_pincode?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_allergies?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_conditions?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_notes?: NullableStringFieldUpdateOperationsInput | string | null;
    notif_journey_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_emergency_notifs?: BoolFieldUpdateOperationsInput | boolean;
    notif_community_updates?: BoolFieldUpdateOperationsInput | boolean;
    notif_email_notifications?: BoolFieldUpdateOperationsInput | boolean;
    notif_sms_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_push_notifications?: BoolFieldUpdateOperationsInput | boolean;
    priv_location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    priv_trusted_contacts?: BoolFieldUpdateOperationsInput | boolean;
    priv_journey_history?: BoolFieldUpdateOperationsInput | boolean;
    priv_anonymous_reports?: BoolFieldUpdateOperationsInput | boolean;
    priv_profile_visibility?: BoolFieldUpdateOperationsInput | boolean;
    membership?: StringFieldUpdateOperationsInput | string;
    last_password_change?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    login_histories?: LoginHistoryUpdateManyWithoutUserNestedInput;
    journeys?: JourneyUpdateManyWithoutUserNestedInput;
    reports?: ReportUpdateManyWithoutUserNestedInput;
    notifications?: NotificationUpdateManyWithoutUserNestedInput;
    preferences?: UserPreferenceUpdateOneWithoutUserNestedInput;
  };

  export type UserUncheckedUpdateWithoutRide_verificationsInput = {
    id?: StringFieldUpdateOperationsInput | string;
    full_name?: StringFieldUpdateOperationsInput | string;
    email?: StringFieldUpdateOperationsInput | string;
    phone?: StringFieldUpdateOperationsInput | string;
    password_hash?: StringFieldUpdateOperationsInput | string;
    emergency_contact_name?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contact_number?: NullableStringFieldUpdateOperationsInput | string | null;
    profile_image?: NullableStringFieldUpdateOperationsInput | string | null;
    safety_score?: IntFieldUpdateOperationsInput | number;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string;
    username?: NullableStringFieldUpdateOperationsInput | string | null;
    dob?: NullableStringFieldUpdateOperationsInput | string | null;
    gender?: NullableStringFieldUpdateOperationsInput | string | null;
    address_location?: NullableStringFieldUpdateOperationsInput | string | null;
    address_city?: NullableStringFieldUpdateOperationsInput | string | null;
    address_state?: NullableStringFieldUpdateOperationsInput | string | null;
    address_country?: NullableStringFieldUpdateOperationsInput | string | null;
    address_pincode?: NullableStringFieldUpdateOperationsInput | string | null;
    emergency_contacts?: NullableJsonNullValueInput | InputJsonValue;
    medical_blood_group?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_allergies?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_conditions?: NullableStringFieldUpdateOperationsInput | string | null;
    medical_notes?: NullableStringFieldUpdateOperationsInput | string | null;
    notif_journey_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_emergency_notifs?: BoolFieldUpdateOperationsInput | boolean;
    notif_community_updates?: BoolFieldUpdateOperationsInput | boolean;
    notif_email_notifications?: BoolFieldUpdateOperationsInput | boolean;
    notif_sms_alerts?: BoolFieldUpdateOperationsInput | boolean;
    notif_push_notifications?: BoolFieldUpdateOperationsInput | boolean;
    priv_location_sharing?: BoolFieldUpdateOperationsInput | boolean;
    priv_trusted_contacts?: BoolFieldUpdateOperationsInput | boolean;
    priv_journey_history?: BoolFieldUpdateOperationsInput | boolean;
    priv_anonymous_reports?: BoolFieldUpdateOperationsInput | boolean;
    priv_profile_visibility?: BoolFieldUpdateOperationsInput | boolean;
    membership?: StringFieldUpdateOperationsInput | string;
    last_password_change?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    login_histories?: LoginHistoryUncheckedUpdateManyWithoutUserNestedInput;
    journeys?: JourneyUncheckedUpdateManyWithoutUserNestedInput;
    reports?: ReportUncheckedUpdateManyWithoutUserNestedInput;
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput;
    preferences?: UserPreferenceUncheckedUpdateOneWithoutUserNestedInput;
  };

  export type LoginHistoryCreateManyUserInput = {
    id?: string;
    ip_address?: string | null;
    device?: string | null;
    browser?: string | null;
    location?: string | null;
    login_time?: Date | string;
  };

  export type JourneyCreateManyUserInput = {
    id?: string;
    from_name: string;
    to_name: string;
    duration: number;
    distance: number;
    risk_level: string;
    status: string;
    created_at?: Date | string;
  };

  export type ReportCreateManyUserInput = {
    id?: string;
    title: string;
    location: string;
    time_ago: string;
    distance_away: string;
    risk_level: string;
    created_at?: Date | string;
  };

  export type NotificationCreateManyUserInput = {
    id?: string;
    title: string;
    message: string;
    read?: boolean;
    created_at?: Date | string;
  };

  export type RideVerificationCreateManyUserInput = {
    id?: string;
    vehicle_number: string;
    driver_name: string;
    ride_provider: string;
    verification_status: string;
    safety_score: number;
    verification_time?: Date | string;
    pickup_location?: string | null;
    destination?: string | null;
    created_at?: Date | string;
  };

  export type LoginHistoryUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    ip_address?: NullableStringFieldUpdateOperationsInput | string | null;
    device?: NullableStringFieldUpdateOperationsInput | string | null;
    browser?: NullableStringFieldUpdateOperationsInput | string | null;
    location?: NullableStringFieldUpdateOperationsInput | string | null;
    login_time?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type LoginHistoryUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    ip_address?: NullableStringFieldUpdateOperationsInput | string | null;
    device?: NullableStringFieldUpdateOperationsInput | string | null;
    browser?: NullableStringFieldUpdateOperationsInput | string | null;
    location?: NullableStringFieldUpdateOperationsInput | string | null;
    login_time?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type LoginHistoryUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    ip_address?: NullableStringFieldUpdateOperationsInput | string | null;
    device?: NullableStringFieldUpdateOperationsInput | string | null;
    browser?: NullableStringFieldUpdateOperationsInput | string | null;
    location?: NullableStringFieldUpdateOperationsInput | string | null;
    login_time?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type JourneyUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    from_name?: StringFieldUpdateOperationsInput | string;
    to_name?: StringFieldUpdateOperationsInput | string;
    duration?: IntFieldUpdateOperationsInput | number;
    distance?: FloatFieldUpdateOperationsInput | number;
    risk_level?: StringFieldUpdateOperationsInput | string;
    status?: StringFieldUpdateOperationsInput | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type JourneyUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    from_name?: StringFieldUpdateOperationsInput | string;
    to_name?: StringFieldUpdateOperationsInput | string;
    duration?: IntFieldUpdateOperationsInput | number;
    distance?: FloatFieldUpdateOperationsInput | number;
    risk_level?: StringFieldUpdateOperationsInput | string;
    status?: StringFieldUpdateOperationsInput | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type JourneyUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    from_name?: StringFieldUpdateOperationsInput | string;
    to_name?: StringFieldUpdateOperationsInput | string;
    duration?: IntFieldUpdateOperationsInput | number;
    distance?: FloatFieldUpdateOperationsInput | number;
    risk_level?: StringFieldUpdateOperationsInput | string;
    status?: StringFieldUpdateOperationsInput | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type ReportUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    title?: StringFieldUpdateOperationsInput | string;
    location?: StringFieldUpdateOperationsInput | string;
    time_ago?: StringFieldUpdateOperationsInput | string;
    distance_away?: StringFieldUpdateOperationsInput | string;
    risk_level?: StringFieldUpdateOperationsInput | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type ReportUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    title?: StringFieldUpdateOperationsInput | string;
    location?: StringFieldUpdateOperationsInput | string;
    time_ago?: StringFieldUpdateOperationsInput | string;
    distance_away?: StringFieldUpdateOperationsInput | string;
    risk_level?: StringFieldUpdateOperationsInput | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type ReportUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    title?: StringFieldUpdateOperationsInput | string;
    location?: StringFieldUpdateOperationsInput | string;
    time_ago?: StringFieldUpdateOperationsInput | string;
    distance_away?: StringFieldUpdateOperationsInput | string;
    risk_level?: StringFieldUpdateOperationsInput | string;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type NotificationUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    title?: StringFieldUpdateOperationsInput | string;
    message?: StringFieldUpdateOperationsInput | string;
    read?: BoolFieldUpdateOperationsInput | boolean;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type NotificationUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    title?: StringFieldUpdateOperationsInput | string;
    message?: StringFieldUpdateOperationsInput | string;
    read?: BoolFieldUpdateOperationsInput | boolean;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type NotificationUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    title?: StringFieldUpdateOperationsInput | string;
    message?: StringFieldUpdateOperationsInput | string;
    read?: BoolFieldUpdateOperationsInput | boolean;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type RideVerificationUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    vehicle_number?: StringFieldUpdateOperationsInput | string;
    driver_name?: StringFieldUpdateOperationsInput | string;
    ride_provider?: StringFieldUpdateOperationsInput | string;
    verification_status?: StringFieldUpdateOperationsInput | string;
    safety_score?: IntFieldUpdateOperationsInput | number;
    verification_time?: DateTimeFieldUpdateOperationsInput | Date | string;
    pickup_location?: NullableStringFieldUpdateOperationsInput | string | null;
    destination?: NullableStringFieldUpdateOperationsInput | string | null;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type RideVerificationUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    vehicle_number?: StringFieldUpdateOperationsInput | string;
    driver_name?: StringFieldUpdateOperationsInput | string;
    ride_provider?: StringFieldUpdateOperationsInput | string;
    verification_status?: StringFieldUpdateOperationsInput | string;
    safety_score?: IntFieldUpdateOperationsInput | number;
    verification_time?: DateTimeFieldUpdateOperationsInput | Date | string;
    pickup_location?: NullableStringFieldUpdateOperationsInput | string | null;
    destination?: NullableStringFieldUpdateOperationsInput | string | null;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  export type RideVerificationUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string;
    vehicle_number?: StringFieldUpdateOperationsInput | string;
    driver_name?: StringFieldUpdateOperationsInput | string;
    ride_provider?: StringFieldUpdateOperationsInput | string;
    verification_status?: StringFieldUpdateOperationsInput | string;
    safety_score?: IntFieldUpdateOperationsInput | number;
    verification_time?: DateTimeFieldUpdateOperationsInput | Date | string;
    pickup_location?: NullableStringFieldUpdateOperationsInput | string | null;
    destination?: NullableStringFieldUpdateOperationsInput | string | null;
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string;
  };

  /**
   * Batch Payload for updateMany & deleteMany & createMany
   */

  export type BatchPayload = {
    count: number;
  };

  /**
   * DMMF
   */
  export const dmmf: runtime.BaseDMMF;
}
