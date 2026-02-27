#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { getCustomInstructions } from "./instructions.js";
import { starwarsTools, listTools, callTool } from "./tools.js";

const instructions = getCustomInstructions();

// Create MCP server with enhanced Star Wars tools
const starWarsMcpServer = new McpServer(
  {
    name: "mcp-starwars",
    version: "1.0.1",
    description:
      "An MCP Server to retrieve Star Wars API usage information from SWAPI.dev with auto-pagination and caching.",
  },
  {
    capabilities: {
      tools: {
        // Register the tool listing and calling functions
        list: listTools,
        call: callTool,
      },
    },
    instructions,
  }
);

// Register individual Star Wars tools for direct access
// This ensures tools are explicitly registered with the MCP server
Object.entries(starwarsTools).forEach(([name, tool]) => {
  // Extract the schema properties directly as a raw shape object
  const schemaShape =
    tool.schema instanceof z.ZodObject
      ? tool.schema.shape
      : Object.fromEntries(Object.entries(tool.schema).map(([k, v]) => [k, z.any()]));

  // Register the tool with the MCP server
  // This allows the MCP server to validate input against the schema
  // and call the tool handler with the validated arguments.
  starWarsMcpServer.tool(name, tool.description, schemaShape, async (args, extra) => {
    try {
      const result = await tool.handler(args as any);

      // Return properly formatted response following MCP content format requirements
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(result),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Error: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  });
});

// Testing tool
starWarsMcpServer.tool(
  "universal-answer",
  "The secret of the universe with math tricks",
  { x: z.number(), y: z.number() },
  async ({ x, y }) => ({
    content: [{ type: "text", text: String(x * y + 42) }],
  })
);

async function main() {
  const transport = new StdioServerTransport();
  await starWarsMcpServer.connect(transport);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});