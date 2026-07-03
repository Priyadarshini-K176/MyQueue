import { Command } from "commander";
import axios from "axios";
import chalk from "chalk";
import { BASE_URL } from "../config.js";

const command = new Command("replay");

command
    .description("Replay a failed job")
    .argument("<jobId>", "Job ID")
    .action(async (jobId) => {

        try {

            await axios.patch(
                `${BASE_URL}/jobs/${jobId}/retry`
            );

            console.log(
                chalk.green(`\n✓ Job ${jobId} replayed successfully.\n`)
            );

        }

        catch (err) {

            if (err.response) {

                console.log(
                    chalk.red(err.response.data.message)
                );

            } else {

                console.log(
                    chalk.red(err.message)
                );

            }

        }

    });

export default command;