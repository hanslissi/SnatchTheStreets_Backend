import "dotenv/config";
import { selectTerritoriesByArenaCode, selectTerritoryByExactOwners } from "../../db/territories/territories.queries";

async function selectTerritoriesByArenaCodeTest() {
  console.log(await selectTerritoriesByArenaCode("B8FC83"));
}

async function selectTerritoryByExactOwnersTest() {
  console.log(await selectTerritoryByExactOwners({arenaCode: 'B8FC83', contenderOwnerIds: [1, 5]}));
}

// selectTerritoriesByArenaCodeTest();
selectTerritoryByExactOwnersTest();
