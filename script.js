const apiKey="7147d16f0d5b1fea42dd68396ff5a007"

let cities=JSON.parse(localStorage.getItem("cities")) || []

let comparisonData=[]
let chart


window.onload=()=>{

detectLocation()

cities.forEach(c=>{
loadWeather(c.city,c.nickname)
})

}

function addCity(){

let city=document.getElementById("cityInput").value.trim()
let nickname=document.getElementById("nicknameInput").value.trim()

if(city===""){
alert("Enter city")
return
}

let exists=cities.some(c=>c.city.toLowerCase()===city.toLowerCase())

if(exists){
alert("City already added")
return
}

if(nickname===""){
nickname="No nickname"
}

cities.push({city,nickname})

localStorage.setItem("cities",JSON.stringify(cities))

loadWeather(city,nickname)

}


/* LOAD WEATHER */

function loadWeather(city,nickname){

fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`)
.then(res=>{

if(!res.ok){

throw new Error(`City "${city}" not found. Please check the spelling.`)

}

return res.json()

})
.then(data=>{

let weather=data.weather[0].main
let temp=data.main.temp
let humidity=data.main.humidity
let wind=data.wind.speed
let icon=data.weather[0].icon

createCard(city,nickname,temp,weather,humidity,wind,icon)

getForecast(city)

comparisonData.push({
city,
temp,
humidity,
wind,
weather
})

updateCityDropdowns()

})
.catch(error=>{

alert(error.message)

// Remove the city from cities if it was added
cities = cities.filter(c => c.city !== city)
localStorage.setItem("cities", JSON.stringify(cities))

// Remove from comparisonData if added
comparisonData = comparisonData.filter(c => c.city !== city)

})

}


/* CREATE CARD */

function createCard(city,nickname,temp,weather,humidity,wind,icon){

let container=document.getElementById("weatherContainer")

let card=document.createElement("div")

card.className="card"

card.innerHTML=`

<h2 class="city-name">${city.replace(/\b\w/g, l => l.toUpperCase())}</h2>

<p>${nickname}</p>

<img src="https://openweathermap.org/img/wn/${icon}@2x.png">

<div class="temp">${temp}°C</div>

<p>${weather}</p>

<p>Humidity: ${humidity}%</p>

<p>Wind: ${wind} m/s</p>

<div class="forecast" id="forecast-${city}"></div>

<button onclick="editCity('${city}')">Edit</button>

<button onclick="removeCity('${city}')">Remove</button>

`

container.appendChild(card)

}


/* FORECAST */

function getForecast(city){

fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`)
.then(res=>{

if(!res.ok){

throw new Error(`Forecast for "${city}" not available.`)

}

return res.json()

})
.then(data=>{

let forecastDiv=document.getElementById(`forecast-${city}`)

forecastDiv.innerHTML=""

for(let i=0;i<40;i+=8){

let temp=data.list[i].main.temp
let icon=data.list[i].weather[0].icon

let date=new Date(data.list[i].dt_txt)

let day=i===0 ? "Today" : date.toLocaleDateString("en-US",{weekday:"short"})

let dayDiv=document.createElement("div")

dayDiv.innerHTML=`
<p>${day}</p>
<img src="https://openweathermap.org/img/wn/${icon}.png">
<p>${temp}°</p>
`

forecastDiv.appendChild(dayDiv)

}

})
.catch(error=>{

console.error(error)

let forecastDiv=document.getElementById(`forecast-${city}`)

forecastDiv.innerHTML="<p>Forecast not available</p>"

})

}


/* UPDATE DROPDOWNS */

function updateCityDropdowns(){

let city1=document.getElementById("city1")
let city2=document.getElementById("city2")

city1.innerHTML=""
city2.innerHTML=""

comparisonData.forEach(c=>{

let option=document.createElement("option")
option.value=c.city
option.textContent=c.city

city1.appendChild(option)
city2.appendChild(option.cloneNode(true))

})

}


/* COMPARE */

function compareCities(){

let c1=document.getElementById("city1").value
let c2=document.getElementById("city2").value

let city1=comparisonData.find(c=>c.city===c1)
let city2=comparisonData.find(c=>c.city===c2)

document.getElementById("comparisonResult").innerHTML=`

<div>

<h3>${city1.city}</h3>

<p>🌡 ${city1.temp}°C</p>
<p>💧 ${city1.humidity}%</p>
<p>💨 ${city1.wind} m/s</p>
<p>☁ ${city1.weather}</p>

</div>

<div>

<h3>${city2.city}</h3>

<p>🌡 ${city2.temp}°C</p>
<p>💧 ${city2.humidity}%</p>
<p>💨 ${city2.wind} m/s</p>
<p>☁ ${city2.weather}</p>

</div>

`

let ctx=document.getElementById("compareChart").getContext("2d")

if(chart){
chart.destroy()
}

chart=new Chart(ctx,{

type:'radar',

data:{
labels:['Temperature','Humidity','Wind'],

datasets:[
{
label:city1.city,
data:[city1.temp,city1.humidity,city1.wind],
backgroundColor:'rgba(255,165,0,0.4)'
},
{
label:city2.city,
data:[city2.temp,city2.humidity,city2.wind],
backgroundColor:'rgba(0,200,255,0.4)'
}
]
}

})

}


/* YATRA */

function getTravelSuggestions(){

let city = document.getElementById("yatraCityInput").value.trim()

if(city === ""){

alert("Enter a city")

return

}

fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`)

.then(res => {

if(!res.ok){

throw new Error(`City "${city}" not found. Please check the spelling.`)

}

return res.json()

})

.then(data => {

let temp = data.main.temp

generateTravelSuggestion(temp)

})

.catch(error => {

alert(error.message)

document.getElementById("travelSuggestions").innerHTML = ""

})

}

function generateTravelSuggestion(userTemp){
    const suggestionCities = ["Manali", "Shimla", "Darjeeling", "Goa", "Mumbai", "Delhi", "Jaipur", "Agra", "Kolkata", "Chennai"];
    
    // Fetch weather for all suggestion cities
    const promises = suggestionCities.map(city => 
        fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`)
        .then(res => res.ok ? res.json() : null)
        .catch(() => null)
    );
    
    Promise.all(promises).then(results => {
        let suggestions = [];
        
        results.forEach((data, index) => {
            if (data) {
                const cityTemp = data.main.temp;
                const cityName = suggestionCities[index];
                
                // Suggest based on temperature difference
                if (userTemp > 30 && cityTemp < 25) {
                    suggestions.push(`${cityName} (${cityTemp}°C - Cooler)`);
                } else if (userTemp < 15 && cityTemp > 25) {
                    suggestions.push(`${cityName} (${cityTemp}°C - Warmer)`);
                } else if (userTemp >= 15 && userTemp <= 30 && Math.abs(userTemp - cityTemp) > 5) {
                    suggestions.push(`${cityName} (${cityTemp}°C - Different climate)`);
                }
            }
        });
        
        if (suggestions.length === 0) {
            suggestions.push("No specific suggestions available. Try different cities!");
        }
        
        const userCity = document.getElementById("yatraCityInput").value;
        document.getElementById("travelSuggestions").innerHTML = `
            <p>Current weather in ${userCity}: ${userTemp}°C</p>
            <p>Suggested destinations:</p>
            <ul>${suggestions.map(s => `<li>${s}</li>`).join('')}</ul>
        `;
    }).catch(() => {
        document.getElementById("travelSuggestions").innerHTML = "<p>Unable to fetch suggestions. Try again later.</p>";
    });
}


/* DARK MODE */

document.getElementById("darkToggle").onclick=()=>{

document.body.classList.toggle("dark")

}


/* TABS */

function openTab(tab){

document.querySelectorAll(".tab-content")
.forEach(t=>t.classList.remove("active"))

document.querySelectorAll(".tab-btn")
.forEach(b=>b.classList.remove("active"))

document.getElementById(tab).classList.add("active")

event.target.classList.add("active")

}

function detectLocation(){

if(!navigator.geolocation){
alert("Geolocation not supported")
return
}

navigator.geolocation.getCurrentPosition(

function(position){

let lat = position.coords.latitude
let lon = position.coords.longitude

fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`)
.then(res => res.json())
.then(data => {

let city = data.name

loadWeather(city,"My Location")

})

},

function(){
alert("Location permission denied")
}

)

}


function removeCity(city){

cities = cities.filter(c => c.city !== city)

localStorage.setItem("cities", JSON.stringify(cities))

location.reload()

}


function editCity(city){

let newNickname = prompt("Enter new nickname:")

if(newNickname !== null){

cities.forEach(c => {

if(c.city === city){

c.nickname = newNickname || "No nickname"

}

})

localStorage.setItem("cities", JSON.stringify(cities))

location.reload()

}

}