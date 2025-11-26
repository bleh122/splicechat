/**
 * Swagger/OpenAPI configuration and documentation for the genomic variant analysis API.
 */

import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

// Swagger specification configuration
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SpliceChat API',
      version: '1.0.0',
      description: 'Genomic variant analysis API using SpliceAI, Pangolin, and MMSplice'
    },
    servers: [
      {
        url: 'http://localhost:8080',
        description: 'Development server'
      }
    ]
  },
  apis: ['./src/swagger.ts']
});

export { swaggerUi, swaggerSpec };

// ============================================================================
// Schema Definitions
// ============================================================================

/**
 * @swagger
 * components:
 *   schemas:
 *     RequestContents:
 *       type: object
 *       required:
 *         - message
 *         - use_mmsplice
 *       properties:
 *         message:
 *           type: string
 *           description: User message or variant query
 *           example: "analyse variant chr1:123456:A:G"
 *         variant:
 *           type: object
 *           nullable: true
 *           description: Parsed variant parameters if present
 *           properties:
 *             hg:
 *               type: number
 *               description: Human genome build version
 *               example: 38
 *             variant:
 *               type: string
 *               description: Variant in chr:pos:ref:alt format
 *               example: "chr1:123456:A:G"
 *         response:
 *           type: string
 *           nullable: true
 *           description: AI-generated response text from previous interaction
 *         prev_results:
 *           type: object
 *           nullable: true
 *           description: Previous API prediction results
 *         use_mmsplice:
 *           type: boolean
 *           description: Whether to include MMSplice predictions
 *           example: true
 *
 *     QueryResponse:
 *       type: object
 *       properties:
 *         response:
 *           type: object
 *           properties:
 *             pangolin_result:
 *               type: object
 *               description: Pangolin splice variant predictions
 *             spliceai_result:
 *               type: object
 *               description: SpliceAI splice variant predictions
 *             mmsplice_result:
 *               type: array
 *               items:
 *                 type: object
 *               description: MMSplice predictions per exon
 *             llm:
 *               type: object
 *               properties:
 *                 text:
 *                   type: string
 *                   description: AI-generated analysis or answer
 */

// ============================================================================
// API Endpoints
// ============================================================================

/**
 * @swagger
 * /query:
 *   post:
 *     summary: Analyse genomic variants or answer natural language questions
 *     description: |
 *       Main endpoint for variant analysis using SpliceAI, Pangolin, and MMSplice neural networks.
 *       Can either analyse a new variant or answer natural language questions about previous results.
 *       Uses OpenAI to interpret queries and provide analysis.
 *     tags:
 *       - Variant Analysis
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: array
 *             items:
 *               $ref: '#/components/schemas/RequestContents'
 *           example:
 *             - message: "Analyse variant chr1:123456:A:G"
 *               variant: null
 *               response: null
 *               prev_results: null
 *               use_mmsplice: true
 *     responses:
 *       200:
 *         description: Successful analysis with prediction results and AI interpretation
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/QueryResponse'
 *       500:
 *         description: Internal server error
 */
