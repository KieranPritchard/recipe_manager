import { type ObjectId } from 'mongodb';
import * as z from 'zod';
import { LoginSchema } from '../schemas/loginSchema.schema.js';
import { NewUserSchema } from '../schemas/newUserSchema.schema.js';
import { ResetPasswordSchema } from '../schemas/resetPasswordSchema.schema.js';
import { recipeSchema } from '../schemas/recipe.schema.js';

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

/** Validated body for POST /api/auth/ */
export type LoginCredentials = z.infer<typeof LoginSchema>;

/** Validated body for POST /api/auth/reset-password */
export type ResetPasswordRequest = z.infer<typeof ResetPasswordSchema>;

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

/** Validated body for POST /api/users and PUT /api/users/:id */
export type NewUser = z.infer<typeof NewUserSchema>;

/** Shape of a user document as stored in MongoDB */
export interface UserDocument {
    _id: ObjectId;
    email: string;
    displayName: string;
    /** SHA-256 hex digest of the user's password */
    passwordHash: string;
    createdAt: Date;
    updatedAt: Date;
}

// ---------------------------------------------------------------------------
// Recipes
// ---------------------------------------------------------------------------

/** Validated body for POST /api/recipes and PUT /api/recipes/:id */
export type Recipe = z.infer<typeof recipeSchema>;

/** Shape of a recipe document as stored in MongoDB */
export interface RecipeDocument extends Recipe {
    _id: ObjectId;
}

// ---------------------------------------------------------------------------
// List
// ---------------------------------------------------------------------------

/** Shape of a shopping-list item document as stored in MongoDB */
export interface ListItemDocument {
    _id: ObjectId;
    name: string;
    userId: string;
}

// ---------------------------------------------------------------------------
// Generic API responses
// ---------------------------------------------------------------------------

export interface MessageResponse {
    message: string;
}
