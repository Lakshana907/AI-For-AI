const appPromise = import("../artifacts/api-server/dist/vercel.mjs");

module.exports = async function handler(req, res) {
  const { default: app } = await appPromise;
  return app(req, res);
};
