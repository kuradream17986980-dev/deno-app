const message = await fetch("/welcome-message")
const welcomeEl = document.querySelector("#welcomeMessage")

welcomeEl.innerText = await message.text()
welcomeEl.classList.add("welcome--in")
