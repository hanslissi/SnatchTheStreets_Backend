import "dotenv/config";
import { DatabaseError, PoolClient } from "pg";
import { colorizeLogMsg } from "../../util/loggingUtils";
import { dbV1MigrationQueryStatements } from "./migrations/dbV1";
import { dbV2MigrationQueryStatements } from "./migrations/dbV2";
import migratorDb from "./db_migrator";

type DBMigration = {
  description: string;
  migrate: (dbClient: PoolClient) => Promise<void>;
};

// Sequential migrations for the database. Like a mini version of database version control
const migrations: DBMigration[] = [
  {
    description:
      "Add basic structure of users, snatch_arenas, snatch_patches, snatch_arena_contenders with each contender only having one territory. And a function that generates a 6 letter UUID for an arena",
    migrate: async (dbClient) => {
      for (const query of dbV1MigrationQueryStatements) {
        await dbClient.query(query);
      }
    },
  },
  {
    description:
      "Add territories, territory_owners tables and alter snatch_patches and snatch_arena_contenders. All to support multi-contender territories. Also migrates all current data to this new db schema (hopefully)",
    migrate: async (dbClient) => {
      for (const query of dbV2MigrationQueryStatements) {
        await dbClient.query(query);
      }
    },
  },
];

const DBUPGRADELOG = `${colorizeLogMsg(" DB-UPGRADE ", { bgColor: "cyan" })}>`;

const setDBVersion = async (version: number, dbClient: PoolClient) => {
  try {
    await dbClient.query(`INSERT INTO db_version (version) VALUES ($1)`, [version]);
  } catch (error) {
    // Ignore PostgreSQL unique violation
    if (!(error instanceof DatabaseError && error.code === "23505")) throw error;
  }
};

const getCurrentDBVersion = async () => {
  const client = await migratorDb.connect();
  try {
    return (await client.query<{ version: number }>("SELECT MAX(version) version FROM db_version"))
      .rows[0].version;
  } catch (error) {
    // Ignore PostgreSQL relation does not exist error
    if (!(error instanceof DatabaseError && error.code === "42P01")) throw error;
  }
  return 0;
};

const upgradeDB = async () => {
  const client = await migratorDb.connect();
  try {
    console.log(DBUPGRADELOG, colorizeLogMsg("Starting db upgrade workflow", { color: "cyan" }));

    // print postgresql notices
    client.on("notice", (message) => {
      console.log(DBUPGRADELOG, colorizeLogMsg(`PG-Notice: ${message.message}`, { color: "yellow" }));
    });

    await client.query("BEGIN");

    const currentDBVersion = await getCurrentDBVersion();
    console.log(
      DBUPGRADELOG,
      colorizeLogMsg(
        `Current db version: ${currentDBVersion}; Newest version is: ${migrations.length}`,
        { color: "cyan" }
      )
    );

    // only execute migrations that are newer than the current version (if on version 1 => start migration at index 1 which is version 2)
    for (let i = currentDBVersion; i < migrations.length; i++) {
      const { description, migrate } = migrations[i];

      // execute migrations for that version
      await migrate(client);
      await setDBVersion(i + 1, client);

      console.log(
        DBUPGRADELOG,
        colorizeLogMsg(`[${i + 1}/${migrations.length}] DONE - ${description}`, { color: "cyan" })
      );
    }
    await client.query("COMMIT");

    const versionAfterUpgrade = await getCurrentDBVersion();

    console.log(
      DBUPGRADELOG,
      colorizeLogMsg(`DB migrations finished. DB version is now at: ${versionAfterUpgrade}`, {
        color: "green",
      })
    );
  } catch (error) {
    await client.query("ROLLBACK");
    console.log(
      DBUPGRADELOG,
      colorizeLogMsg("Failed to complete db upgrade workflow, see error below.", { color: "red" })
    );
    throw error;
  } finally {
    client.release();
  }
  process.exit();
};

upgradeDB();
