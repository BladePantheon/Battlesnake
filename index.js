// Welcome to
// __________         __    __  .__                               __
// \______   \_____ _/  |__/  |_|  |   ____   ______ ____ _____  |  | __ ____
//  |    |  _/\__  \\   __\   __\  | _/ __ \ /  ___//    \\__  \ |  |/ // __ \
//  |    |   \ / __ \|  |  |  | |  |_\  ___/ \___ \|   |  \/ __ \|    <\  ___/
//  |________/(______/__|  |__| |____/\_____>______>___|__(______/__|__\\_____>
//
// This file starts the Battlesnake web server.
// The snake's logic lives in snake.js.
//
// For more info see docs.battlesnake.com

import runServer from "./server.js";
import { info, start, move, end } from "./snake.js";

runServer({
  info,
  start,
  move,
  end,
});
