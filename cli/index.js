#!/usr/bin/env node

import { Command } from "commander";

import stats from "./commands/stats.js";
import workers from "./commands/workers.js";
import inflight from "./commands/inflight.js";
import dlq from "./commands/dlq.js";
import replay from "./commands/replay.js";
import submit from "./commands/submit.js";
import health from "./commands/health.js";

const program = new Command();

program
    .name("queue")
    .description("QueueForge CLI")
    .version("1.0.0");

program.addCommand(stats);
program.addCommand(workers);
program.addCommand(inflight);
program.addCommand(dlq);
program.addCommand(replay);
program.addCommand(submit);
program.addCommand(health);

program.parse(process.argv);