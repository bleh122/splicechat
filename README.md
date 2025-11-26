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

Before being able to run this project locally (without docker), you will have add a `.env` file to the backend, with the path `backend/.env` containing the single line `OPENAI_API_KEY=api_key_text_here`. The api key text can be found in our group's Microsoft teams channel, sent by our client under a comment.

The backend server can be run using the command `npm run start` in the `./backend` directory.

The frontend webapp can be run using the command `npm run dev`in the `./frontend` directory.

Once the backend is running, you can access the interactive API documentation at `http://localhost:8080/api-docs`.

## Running with Docker

Alternatively, you can run both the backend and frontend using Docker (primarily useful for manual testing, as our automatic testing relies on running the frontend and backend locally). Ensure you have Docker and Docker Compose installed on your system.

Create a `.env` file in the root directory with your OpenAI API key:

```bash
EXT_OPENAI_API_KEY=your_api_key_here
```

Then start the services using Docker Compose from the root directory:

```bash
> sudo docker compose up
```

This will:

- Build and start the backend server (accessible at `http://localhost:8080`)
  - API documentation available at `http://localhost:8080/api-docs`
- Build and start the frontend application (accessible at `http://localhost:8001`)
- The frontend container will wait for the backend to be ready before starting
- The backend will use the OpenAI API key from your `.env` file

To stop the services, use:

```bash
> sudo docker compose down
```

# Installing MMSplice Microservice Dependencies and Startup

Begin each step from the root directory. Please note that MMSplice is an extremely powerful neural network and requires a large amount of dedicated system memory.
A minimum of 16GB is recommended.

### Required whole genome files:

```bash
> cd microservices/mmsplice
> wget https://ftp.ebi.ac.uk/pub/databases/gencode/Gencode_human/release_49/GRCh38.primary_assembly.genome.fa.gz
> gunzip GRCh38.primary_assembly.genome.fa.gz
> wget https://ftp.ebi.ac.uk/pub/databases/gencode/Gencode_human/release_49/gencode.v49.basic.annotation.gtf.gz
> gunzip gencode.v49.basic.annotation.gtf.gz
> sed -i -E 's/>chr.[^ ]? />/' GRCh38.primary_assembly.genome.fa
```

### Microservice Startup:

```bash
> cd microservices
> sudo docker compose up
```

The MMSplice microservice should be running if you wish to leverage the MMSplice neural network when using SpliceChat.

To stop the service, use:

```bash
> sudo docker compose down
```

# Testing Approach

### Frontend:

Before running the frontend tests, ensure both the backend server and frontend development server are running. Start the backend using `npm run start` in the `./backend` directory, and start the frontend using `npm run dev` in the `./frontend` directory. The MMSplice microservice should NOT be running as this will make the tests take much longer and cause them to time out.

To run the frontend tests, begin in the root directory and run:

```bash
> cd frontend
> npm i
> npx cypress open
```

then select E2E testing, then Chrome, then 'Start E2E testing in Chrome'. Next, select 'tests' under E2E Specs. If Chrome is not installed, Electron should also work.

Note: If Cypress displays an error about missing dependencies, follow the instructions provided in the error message to install the required packages for your operating system.

For testing the frontend, our approach was primarily to ensure successful rendering of elements and functionality of elements. The most effective way to test this was through Cypress, as Cypress gives a visual representation of the end-to-end tests as they execute, and Cypress allows for element functionality to be tested as if a user is actually using the webapp.

The Cypress tests cover the range of all features a reasonable user would have available to them on the website. Most of the cases tested are happy cases, such as opening and closing menus, modals and toggling on and off features. A successful reset is tested, successful text input, successful submission of a query, and successful rendering of the response data.

The only sad cases which are directly relevant to - and are handled by the frontend are also tested. This includes the case in which an invalid variant is entered as the first query, in which a pop up appears and is dismissed in the Cypress test.

The Cypress tests do have the potential to fail due to them relying on the backend to function. Sometimes, the response from the backend can be too slow due to relying on calls to external APIs (for example Pangolin and SpliceAI) and result in the test timing out, however this should rarely occur as the Cypress tests intercept the HTTP requests and responses sent when the query button is pressed, and waits for response.

As the Cypress tests are able to intercept requests and responses, I additionally am able to test functionality on the frontend such as the toggle for the experimental MMSplice feature notifying the backend to include MMSplice. What the backend does with this flag is tested indepedently in the backend tests.

### Backend:

To run the backend tests, begin in the root directory and run:

```bash
> cd backend
> npm i
> npm run test
```

For testing the backend, our approach was primarily to ensure correct functionality of helper functions and API orchestration logic. The most effective way to test this was through Jest unit tests, as Jest provides comprehensive mocking capabilities and allows for isolated testing of individual functions without requiring external API calls.

The Jest tests cover the range of all core backend functionality. Most of the cases tested are happy cases, such as successful API calls to Pangolin, SpliceAI, and MMSplice, correct result summarisation, and proper handling of existing cached results. The tests verify successful dependency injection, correct API result aggregation, and accurate data transformation.

The sad cases which are handled by the backend are also tested. This includes cases where API calls fail, where results are already cached and should not trigger redundant API calls, and where the MMSplice feature is disabled by the user and should not be invoked.

The Jest tests use dependency injection to mock API functions, eliminating reliance on external services. This ensures tests run quickly and reliably without timing out or failing due to external API availability. All API responses are mocked with type-safe test data that matches the expected interface definitions.

As the Jest tests use mocked API functions, they are able to test backend functionality in isolation, such as the logic for conditionally calling MMSplice based on the user's toggle flag, proper error handling with Promise.allSettled, and correct summarisation of results to reduce token usage when building LLM prompts.

The backend tests do not require any external services to be running. All dependencies are mocked, making the tests fast, reliable, and independent of network conditions or external API availability.
