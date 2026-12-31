#!/usr/bin/env bash
# Deploys run from GitHub Actions only (.github/workflows/frontend-deploy.yml): push to main, or
# start the "Deploy Frontend" workflow by hand. This script used to upload dist/, the output of the
# old build, which can still be on your machine.
echo "Use the 'Deploy Frontend' workflow in GitHub Actions instead." >&2
exit 1
