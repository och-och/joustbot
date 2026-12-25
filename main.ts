import { Bot, InlineKeyboard, InlineQueryResultBuilder } from "npm:grammy@1.48.0"


main()
function main() {
	const botToken = Deno.env.get("BOT_TOKEN")
	if (botToken) {
		startBot(botToken)
	}
	else {
		console.log("Please set the BOT_TOKEN environment variable 🥺")
	}
}


function startBot(token: string) {
	const bot = new Bot(token)

	bot.command("feed", ctx => {
		const food = ctx.match.trim() || "nothing"
		const fedOptions = ["fed", "good", "nice", "still hungry"]
		const fed = pickRandom(fedOptions)
		const message = [
			`You feed ${food} to the horse.`,
			`The horse is ${fed}.`
		].join("\n")
		ctx.reply(message, { reply_parameters: { message_id: ctx.message?.message_id } })
	})

	bot.on("inline_query", ctx => {
		const keyboard = new InlineKeyboard()
			.text("Challenge!", `joust-accept:${ctx.from.first_name}`)
		const result = InlineQueryResultBuilder
			.article("id-3", "Joust!", { reply_markup: keyboard })
			.text("I want to joust!")
		ctx.answerInlineQuery([result], { cache_time: 2, is_personal: true }).catch()
	})

	bot.callbackQuery(/joust-accept:(?<user_name>.+)/, async ctx => {
		const alice = (() => {
			if (typeof ctx.match == "object" && ctx.match.groups)
				return ctx.match.groups.user_name
			return null
		})()
		if (!alice) return


		const bob = ctx.from.first_name
		if (alice === bob) {
			ctx.editMessageText([
				`${bob} challenges ${pickRandom(["themselves", "themself"])}!`,
				pickRandom([`and loses.`, `and wins!!`])
			].join("\n")).catch()
			return
		}
		const winner = pickRandom([alice, bob])
		ctx.editMessageText([
			`${bob} challenges ${alice}!`,
			`${winner} win!!`
		].join("\n")).catch()
	})

	bot.start()
	console.log("Bot started!!")
}


function pickRandom<T>(array: Array<T>): T {
	return array[Math.floor(Math.random()*array.length)]
}
