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

# Testing Approach

### Frontend:

To run the frontend tests, begin in the root directory and run:
```
> cd frontend
> npm i
> npx cypress open
```
then select E2E testing, then Chrome, then 'Start E2E testing in Chrome'. Next, select 'tests' under E2E Specs. If Chrome is not installed, Electron should also work.

For testing the frontend, our approach was primarily to ensure successful rendering of elements and functionality of elements. The most effective way to test this was through Cypress, as Cypress gives a visual representation of the end-to-end tests as they execute, and Cypress allows for element functionality to be tested as if a user is actually using the webapp.

The Cypress tests cover the range of all features a reasonable user would have available to them on the website. Most of the cases tested are happy cases, such as opening and closing menus, modals and toggling on and off features. A successful reset is tested, successful text input, successful submission of a query, and successful rendering of the response data.

The only sad cases which are directly relevant to - and are handled by the frontend are also tested. This includes the case in which an invalid variant is entered as the first query, in which a pop up appears and is dismissed in the Cypress test.

The Cypress tests do have the potential to fail due to them relying on the backend to function. Sometimes, the response from the backend can be too slow due to relying on calls to external APIs (for example Pangolin and SpliceAI) and result in the test timing out, however this should rarely occur as the Cypress tests intercept the HTTP requests and responses sent when the query button is pressed, and waits for response.

As the Cypress tests are able to intercept requests and responses, I additionally am able to test functionality on the frontend such as the toggle for the experimental MMSplice feature notifying the backend to include MMSplice. What the backend does with this flag is tested indepedently in the backend tests.

Please note for the Cypress tests, the backend should be running but the MMSplice microservice should NOT be running as this will make the tests take much longer in order to show the same frontend functionality, which will cause them to time out.