import { Command } from "commander";
import axios from "axios";
import chalk from "chalk";
import Table from "cli-table3";
import { BASE_URL } from "../config.js";

const command = new Command("inflight");

command.description("Show in-flight jobs");

command.action(async () => {

    try {

        const res = await axios.get(`${BASE_URL}/jobs/inflight`);

        const table = new Table({

            head: [
                chalk.cyan("Job ID"),
                chalk.cyan("Type"),
                chalk.cyan("Worker"),
                chalk.cyan("Visibility Timeout")
            ]

        });

        res.data.forEach(job => {

            table.push([

                job.id.substring(0,8),

                job.type,

                job.claimed_by.substring(0,8),

                new Date(job.visibility_timeout_until)
                    .toLocaleTimeString()

            ]);

        });

        console.log(chalk.green("\nIn-Flight Jobs\n"));

        console.log(table.toString());

    }

    catch (err) {

        console.log(chalk.red(err.message));

    }

});

export default command;