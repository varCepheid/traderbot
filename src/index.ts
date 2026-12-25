import {
	InteractionResponseFlags,
  InteractionResponseType,
  InteractionType,
  MessageComponentTypes,
  verifyKey,
} from 'discord-interactions';

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    // Ed25519 signature verification
    const signature = request.headers.get('x-signature-ed25519') ?? '';
    const timestamp = request.headers.get('x-signature-timestamp') ?? '';
    const body = await request.text();

    const isValid = await verifyKey(body, signature, timestamp, env.PUBLIC_KEY);
    if (!isValid) {
      return new Response('Bad request signature', { status: 401 });
    }

    const interaction = JSON.parse(body);

    // Respond to Discord's ping (health check)
    if (interaction.type === InteractionType.PING) {
      return Response.json({ type: InteractionResponseType.PONG });
    }

    // Handle slash commands
    if (interaction.type === InteractionType.APPLICATION_COMMAND) {
      const { name } = interaction.data;

      switch (name) {
				case "test":
					return Response.json({
						type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
						data: {
							flags: InteractionResponseFlags.IS_COMPONENTS_V2,
            components: [
              {
                type: MessageComponentTypes.TEXT_DISPLAY,
                content: `Hello World!`,
              },
            ],
						}
					})
				default:
					console.error(`unknown command: ${name}`);
      		return new Response('Unknown command', { status: 400 });
			}
    }
		// handle response buttons & dropdowns
		else if (interaction.type === InteractionType.MESSAGE_COMPONENT) {
			// custom_id set in payload when sending message component
			const componentId: string = interaction.custom_id;

			if (componentId.startsWith('')) {
				return Response.json({
				type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
				data: {}
			})
			}	
		}
    return new Response('Unknown interaction', { status: 400 });
  }
};

interface Env {
	PUBLIC_KEY: string,
	DISCORD_TOKEN: string
}