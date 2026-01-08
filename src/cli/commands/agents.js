/**
 * Agents command for Base44 CLI
 * 
 * Provides access to the agents API for managing conversations.
 * Note: Requires ACCESS_TOKEN (user JWT), not API_KEY.
 */


import { callGatewayRaw } from '../../core/utils/gateway-client.js';
// V2: Thin Proxy imports
import { callGatewayThin, buildAgentsPath, getGatewayConfig } from '../../core/utils/gateway-client-thin.js';
import { formatOutput } from '../utils/output.js';
import chalk from 'chalk';



/**
 * List all conversations
 * @param {Object} options - { limit, agent, output, savePath, useGatewayThin, useServiceRole }
 */
export async function listConversations(options) {
    const { limit = 100, agent = null, output = 'json', savePath = null, sort = '-created_date', skip = 0, useGatewayThin = false, useServiceRole = false } = options;

    let conversations;

    // Gateway Mode: Use Thin Proxy
    console.log(chalk.dim('Listing conversations via Gateway...'));
    const config = getGatewayConfig();
    if (!config) throw new Error('Gateway configuration missing. Set BASE44_GATEWAY_URL, BASE44_API_KEY, BASE44_APP_ID.');

    const queryParams = { limit, skip, sort };
    if (agent) queryParams.agent_name = agent;

    const path = buildAgentsPath(config.appId, { action: 'conversations', queryParams });
    const result = await callGatewayThin({ path, httpMethod: 'GET' });

    if (!result.success) {
        throw new Error(result.error || 'Gateway Thin listConversations failed');
    }
    conversations = result.data || [];

    // Add summary info
    const summary = Array.isArray(conversations) ? conversations.map(conv => ({
        id: conv.id,
        agent_name: conv.agent_name,
        messages_count: conv.messages?.length || 0,
        created_date: conv.created_date,
        metadata: conv.metadata
    })) : [];

    formatOutput(summary, output, savePath);
    return summary;
}

/**
 * Get a specific conversation by ID
 * @param {string} conversationId - The conversation ID
 * @param {Object} options - { output, savePath, includeMessages, useGateway, useGatewayThin, useServiceRole }
 */
export async function getConversation(conversationId, options) {
    let conversation;

    // Gateway Mode: Use Thin Proxy (both --gateway and --gateway-thin)
    console.log(chalk.dim('Getting conversation via Gateway...'));
    const config = getGatewayConfig();
    if (!config) throw new Error('Gateway configuration missing. Set BASE44_GATEWAY_URL, BASE44_API_KEY, BASE44_APP_ID.');

    const path = buildAgentsPath(config.appId, { action: 'conversations', conversationId });
    const result = await callGatewayThin({ path, httpMethod: 'GET' });

    if (!result.success) {
        throw new Error(result.error || 'Gateway Thin getConversation failed');
    }
    conversation = result.data;

    if (!conversation) {
        throw new Error(`Conversation ${conversationId} not found`);
    }

    // Optionally strip messages for summary view
    const outputResult = includeMessages ? conversation : {
        id: conversation.id,
        agent_name: conversation.agent_name,
        messages_count: conversation.messages?.length || 0,
        created_date: conversation.created_date,
        metadata: conversation.metadata
    };

    formatOutput(outputResult, output, savePath);
    return outputResult;
}

/**
 * Create a new conversation
 * @param {string} agentName - Name of the agent
 * @param {Object} options - { metadata, output, useGatewayThin, useServiceRole }
 */
export async function createConversation(agentName, options) {
    const { metadata = null, output = 'json', useGatewayThin = false, useServiceRole = false } = options;

    if (!agentName) {
        throw new Error('Agent name is required');
    }

    const conversationData = {
        agent_name: agentName
    };

    if (metadata) {
        try {
            conversationData.metadata = typeof metadata === 'string'
                ? JSON.parse(metadata)
                : metadata;
        } catch (e) {
            throw new Error(`Invalid metadata JSON: ${e.message}`);
        }
    }

    let conversation;

    // Gateway Mode: Use Thin Proxy (both --gateway and --gateway-thin)
    console.log(chalk.dim('Creating conversation via Gateway...'));
    const config = getGatewayConfig();
    if (!config) throw new Error('Gateway configuration missing. Set BASE44_GATEWAY_URL, BASE44_API_KEY, BASE44_APP_ID.');

    const path = buildAgentsPath(config.appId, { action: 'conversations' });
    const result = await callGatewayThin({ path, httpMethod: 'POST', body: conversationData });

    if (!result.success) {
        throw new Error(result.error || 'Gateway Thin createConversation failed');
    }
    conversation = result.data;

    console.log(chalk.green(`✓ Conversation created: ${conversation.id}`));
    formatOutput(conversation, output, null);

    return conversation;
}

/**
 * Get WhatsApp connection URL for an agent
 * @param {string} agentName - Name of the agent
 * @param {Object} options - { useGateway, useServiceRole }
 */
export async function getWhatsAppURL(agentName, options = {}) {
    // Note: getWhatsAppConnectURL is synchronous in SDK usually, but gateway call is async.
    // We'll support async for gateway mode.
    const { useServiceRole = false } = options;

    if (!agentName) {
        throw new Error('Agent name is required');
    }

    let url;
    console.log(chalk.dim('Getting WhatsApp URL via Gateway...'));
    const config = getGatewayConfig();
    if (!config) throw new Error('Gateway configuration missing. Set BASE44_GATEWAY_URL, BASE44_API_KEY, BASE44_APP_ID.');

    const path = buildAgentsPath(config.appId, { action: 'whatsapp', queryParams: { agent: agentName } });
    const result = await callGatewayThin({ path, httpMethod: 'GET' });

    if (!result.success) {
        throw new Error(result.error || 'Gateway Thin getWhatsAppURL failed');
    }
    url = result.data.url;

    console.log(chalk.bold('\n📱 WhatsApp Connection URL:\n'));
    console.log(chalk.cyan(url));
    console.log(chalk.dim('\nOpen this URL in a browser to connect WhatsApp.\n'));

    return url;
}

/**
 * Send a message to a conversation
 * Uses SDK's addMessage with subscribeToConversation for proper WebSocket handling
 * OR uses Gateway to bypass WebSocket if useGateway is true.
 * @param {string} conversationId - The conversation ID
 * @param {string} message - The message content
 * @param {Object} options - { output, useGateway, useGatewayThin, useServiceRole }
 */
export async function sendMessage(conversationId, message, options) {
    const { output = 'json', useGateway = false, useGatewayThin = false, useServiceRole = false } = options;

    if (!conversationId) {
        throw new Error('Conversation ID is required');
    }
    if (!message) {
        throw new Error('Message content is required');
    }

    console.log(chalk.dim('Sending message via Gateway...'));
    const config = getGatewayConfig();
    if (!config) throw new Error('Gateway configuration missing. Set BASE44_GATEWAY_URL, BASE44_API_KEY, BASE44_APP_ID.');

    const msgObj = {
        id: `cli-${Date.now()}`,
        role: 'user',
        content: message
    };

    const path = buildAgentsPath(config.appId, { action: 'conversations', conversationId }) + '/messages';
    const result = await callGatewayThin({ path, httpMethod: 'POST', body: msgObj });

    if (!result.success) {
        throw new Error(result.error || 'Gateway Thin sendMessage failed');
    }

    console.log(chalk.green('✓ Message sent via Gateway'));
    if (output === 'json') {
        formatOutput(result.data, output, null);
    }
    return result.data;
}
