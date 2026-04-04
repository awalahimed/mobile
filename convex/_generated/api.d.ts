/* eslint-disable */
import type * as admissionRequirements from "../admissionRequirements.js";
import type * as announcements from "../announcements.js";
import type * as departments from "../departments.js";
import type * as reviews from "../reviews.js";
import type * as universities from "../universities.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admissionRequirements: typeof admissionRequirements;
  announcements: typeof announcements;
  departments: typeof departments;
  reviews: typeof reviews;
  universities: typeof universities;
}>;

export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
