import { Command } from "commander";
import axios from "axios";
import chalk from "chalk";
import Table from "cli-table3";
import { BASE_URL } from "../config.js";

const command = new Command("dlq");

command.description("Show Dead Letter Queue");

command.action(async () => {

    try {

        const res = await axios.get(
            `${BASE_URL}/jobs?status=FAILED`
        );

        const jobs = res.data;

        if (jobs.length === 0) {

            console.log(
                chalk.green("\n✓ Dead Letter Queue is empty\n")
            );

            return;

        }

        const table = new Table({

            head: [

                chalk.cyan("Job ID"),
                chalk.cyan("Type"),
                chalk.cyan("Attempts"),
                chalk.cyan("Priority")

            ]

        });

        jobs.forEach(job => {

            table.push([

                job.id.substring(0,8),

                job.type,

                job.attempts,

                job.priority

            ]);

        });

        console.log(chalk.red("\nDead Letter Queue\n"));

        console.log(table.toString());

    }

    catch(err){

        console.log(chalk.red(err.message));

    }

});

export default command;