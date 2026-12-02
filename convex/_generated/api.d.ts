/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as accounts from "../accounts.js";
import type * as billing from "../billing.js";
import type * as bookings from "../bookings.js";
import type * as emails from "../emails.js";
import type * as eventTypes from "../eventTypes.js";
import type * as http from "../http.js";
import type * as lib_auth from "../lib/auth.js";
import type * as lib_availability from "../lib/availability.js";
import type * as lib_booking from "../lib/booking.js";
import type * as lib_emailTemplate from "../lib/emailTemplate.js";
import type * as lib_eventType from "../lib/eventType.js";
import type * as lib_ics from "../lib/ics.js";
import type * as lib_plan from "../lib/plan.js";
import type * as lib_slots from "../lib/slots.js";
import type * as lib_slug from "../lib/slug.js";
import type * as lib_username from "../lib/username.js";
import type * as public_ from "../public.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  accounts: typeof accounts;
  billing: typeof billing;
  bookings: typeof bookings;
  emails: typeof emails;
  eventTypes: typeof eventTypes;
  http: typeof http;
  "lib/auth": typeof lib_auth;
  "lib/availability": typeof lib_availability;
  "lib/booking": typeof lib_booking;
  "lib/emailTemplate": typeof lib_emailTemplate;
  "lib/eventType": typeof lib_eventType;
  "lib/ics": typeof lib_ics;
  "lib/plan": typeof lib_plan;
  "lib/slots": typeof lib_slots;
  "lib/slug": typeof lib_slug;
  "lib/username": typeof lib_username;
  public: typeof public_;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  resend: import("@convex-dev/resend/_generated/component.js").ComponentApi<"resend">;
  stripe: import("@convex-dev/stripe/_generated/component.js").ComponentApi<"stripe">;
};
