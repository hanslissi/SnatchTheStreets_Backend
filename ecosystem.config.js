module.exports = {
  apps: [
    {
      name: "sts_backend",
      interpreter: 'npm',
      interpreter_args: 'run start',
      cwd: __dirname,
    },
  ],
};