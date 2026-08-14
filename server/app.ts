import express from 'express';
import * as dotenv from "dotenv";
import session from 'express-session';
import { MongoClient, ServerApiVersion } from 'mongodb';
import * as z from 'zod';