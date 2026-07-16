const express = require("express");
const router = express.Router();

const { analyzeDomain } = require("../services/domain.service");

router.post("/analyze", (req, res) => {
    const { domain } = req.body;

    if (!domain) {
        return res.status(400).json({
            error: "Domain is required"
        });
    }

    const result = analyzeDomain(domain);

    res.json(result);
});

module.exports = router;