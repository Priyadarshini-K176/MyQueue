import { Command } from "commander";
import axios from "axios";
import Table from "cli-table3";
import chalk from "chalk";
import { BASE_URL } from "../config.js";

const command = new Command("workers");

command.description("Show worker information");

command.action(async () => {

    try {

        const res = await axios.get(`${BASE_URL}/workers`);

        const workers = res.data;

        const table = new Table({

            head: [

                chalk.cyan("Worker ID"),
                chalk.cyan("Status"),
                chalk.cyan("Processed"),
                chalk.cyan("Active Job")

            ]

        });

        workers.forEach(worker => {

            table.push([

                worker.id.substring(0,8),

                worker.status,

                worker.processed_jobs,

                worker.active_job_id
                    ? worker.active_job_id.substring(0,8)
                    : "-"

            ]);

        });

        console.log(chalk.green("\nWorkers\n"));

        console.log(table.toString());

    }

    catch(err){

        console.log(chalk.red(err.message));

    }

});

export default command;