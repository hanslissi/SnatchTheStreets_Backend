import { Pool } from "pg";
import { config } from "../../envConfig";

const pool = new Pool({
  user: config.POSTGRES_DB_APP_MIGRATOR_USER,
  password: config.POSTGRES_DB_APP_MIGRATOR_PASSWORD,
  host: config.POSTGRES_DB_APP_HOST,
  port: config.POSTGRES_DB_APP_PORT,
  database: config.POSTGRES_DB_APP_DB_NAME,
});

export default pool;
