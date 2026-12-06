const serverlessHandler = require('../server/src/server');
const { restoreVercelRequestPath } = require('../server/src/utils/vercelRequest');

module.exports = (req, res) => {
  try {
    restoreVercelRequestPath(req);
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    return res.status(400).type('text/plain').send('Invalid request path');
  }

  return serverlessHandler(req, res);
};
