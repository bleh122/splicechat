[![Open in Visual Studio Code](https://classroom.github.com/assets/open-in-vscode-2e0aaae1b6195c2367325f4f02e2d04e9abb55f0b24a779b69b11b9e10269abc.svg)](https://classroom.github.com/online_ide?assignment_repo_id=20611272&assignment_repo_type=AssignmentRepo)

# Contribution Guide

After cloning this repository and changing the current directory to be that of the repository, run the following command:
```bash
bash git_scripts/setup_pre_commit.sh
```
along with the following commands to install any dependencies for the project
```bash
cd frontend && npm i && cd ../backend && npm i && cd ..
```

The backend server can be run using the command `npm run start` in the `./backend` directory.

The frontend webapp can be run using the command `npm run dev`in the `./frontend` directory.

# Installing MMSplice Microservice Dependencies and Startup

Begin each step from the root directory. Please note that MMSplice is an extremely powerful neural network and requires a large amount of dedicated system memory.
A minimum of 16GB is recommended.

### Required whole genome files:
```
> cd microservices/mmsplice
> wget https://ftp.ebi.ac.uk/pub/databases/gencode/Gencode_human/release_49/GRCh38.primary_assembly.genome.fa.gz
> gunzip GRCh38.primary_assembly.genome.fa.gz
> wget https://ftp.ebi.ac.uk/pub/databases/gencode/Gencode_human/release_49/gencode.v49.basic.annotation.gtf.gz
> gunzip gencode.v49.basic.annotation.gtf.gz
> sed -i -E 's/>chr.[^ ]? />/' GRCh38.primary_assembly.genome.fa
```

### Microservice Startup:
```
> cd microservices
> sudo docker compose up
```

The MMSplice microservice should be running if you wish to leverage the MMSplice neural network when using SpliceChat.