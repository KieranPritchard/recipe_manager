import * as z from 'zod';
import { ObjectId } from 'mongodb';

// Stores the schema for validating the user input
export const objectIdSchema = z
    .string()
    .refine(ObjectId.isValid, { message: 'Invalid ObjectId' })
    .transform((val) => new ObjectId(val));