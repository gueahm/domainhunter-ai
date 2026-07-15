const express = require("express");

const router = express.Router();

router.post("/analyze", (req, res) => {

    const { domain } = req.body;

    if (!domain) {
        return res.status(400).json({
            error: "Domain is required"
        });
    }

    const brand = domain
        .replace(/^https?:\/\//, "")
        .replace(/^www\./, "")
        .split(".")[0];

    res.json({
        domain,
        brand,
        extension: domain.split(".").pop(),
        status: "Analyzed successfully"
    });

});

module.exports = router;