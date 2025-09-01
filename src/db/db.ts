import { Client, DatabaseError } from "pg";

const client = new Client({
  user: process.env.POSTGRES_DB_APP_USER,
  password: process.env.POSTGRES_DB_APP_PASSWORD,
  host: process.env.POSTGRES_DB_APP_HOST,
  port: Number(process.env.POSTGRES_DB_APP_PORT),
  database: process.env.POSTGRES_DB_APP_DB_NAME,
});

client.connect();

export default client;
