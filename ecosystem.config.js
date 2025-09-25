module.exports = {
  apps: [
    {
      name: "sts_backend",
      script: 'npm',
      cwd: __dirname,
      args: 'run start',
    },
  ],
};
