import { Command } from "commander";
import axios from "axios";
import chalk from "chalk";
import Table from "cli-table3";
import { BASE_URL } from "../config.js";

const command = new Command("health");

command.description("Show QueueForge health status");

command.action(async () => {

    try {

        const res = await axios.get(`${BASE_URL}/api/health`);

        const health = res.data;

        const table = new Table({

            head: [
                chalk.cyan("Service"),
                chalk.cyan("Status")
            ]

        });

        Object.entries(health).forEach(([service, status]) => {

            table.push([
                service.toUpperCase(),
                status === "UP"
                    ? chalk.green("✓ UP")
                    : chalk.red("✗ DOWN")
            ]);

        });

        console.log(chalk.green("\nQueueForge Health\n"));

        console.log(table.toString());

    }

    catch (err) {

        console.log(
            chalk.red("Unable to connect to QueueForge")
        );

    }

});

export default command;