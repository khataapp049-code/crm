// Vercel Serverless Function entry point for Nastro Blu Retail CRM
const { handleRequest } = require('../backend/src/server');

module.exports = async (req, res) => {
  return handleRequest(req, res);
};
