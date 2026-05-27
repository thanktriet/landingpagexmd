module.exports = {
  apps: [
    {
      name: "landing-nt",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000",
      cwd: __dirname,
      instances: 1,
      exec_mode: "fork",
      env: { NODE_ENV: "production" },
      max_memory_restart: "512M",
      out_file: "/home/deploy/logs/landing-nt.out.log",
      error_file: "/home/deploy/logs/landing-nt.err.log",
      merge_logs: true,
      time: true,
    },
  ],
};
