import { Command } from "commander";
import axios from "axios";
import chalk from "chalk";
import fs from "fs";
import { BASE_URL } from "../config.js";

const command = new Command("submit");

command
    .description("Submit a job from a JSON file")
    .argument("<file>", "Job JSON file")
    .action(async (file) => {

        try {

            const job = JSON.parse(
                fs.readFileSync(file, "utf-8")
            );

            const res = await axios.post(
                `${BASE_URL}/jobs`,
                job
            );

            console.log(
                chalk.green("\n✓ Job submitted successfully.\n")
            );

            console.log("Job ID :", res.data.id);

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