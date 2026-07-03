import dashboardService from "./dashboard.service.js";

class DashboardController {

    async getDashboard(req, res) {

        try {

            const dashboard = await dashboardService.getDashboard();

            res.json(dashboard);

        } catch (err) {

            res.status(500).json({
                message: err.message
            });

        }

    }

}

export default new DashboardController();