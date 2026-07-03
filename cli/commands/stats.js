import { Command } from "commander";
import axios from "axios";
import Table from "cli-table3";
import chalk from "chalk";

const command = new Command("stats");

command.description("Show queue statistics");

command.action(async () => {

    try {

        const res = await axios.get("http://localhost:3000/jobs/metrics");

        const metrics = res.data;

        const table = new Table({
            head: [
                chalk.blue("Metric"),
                chalk.blue("Value")
            ]
        });

        table.push(
            ["Pending", metrics.pending],
            ["Processing", metrics.processing],
            ["Completed", metrics.completed],
            ["Failed", metrics.failed]
        );

        console.log(chalk.green("\nQueue Statistics\n"));

        console.log(table.toString());

    }

    catch (err) {

        console.log(chalk.red("Unable to fetch queue statistics"));

    }

});

export default command;