const { getBottleneckAnalytics } = require('../services/analyticsService');

exports.getBottlenecks = async (req, res) => {
  try {
    const data = await getBottleneckAnalytics();
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};