// const pcInfo = require('./lib/pcinfoclient')
import preferences from '../preferences.json' with { type: 'json' }
import config from '../config.json' with { type: 'json' }
import Client from '../Client.ts'
import sendData from './hid.js'

const client = new Client(config.server_url, preferences)

/**
 *  
 * @returns {
*  cpu: { temperature, load, power },
*  gpu: { temperature, load, power, vram },
*  ram: { load }
* } 
*/
function formatDataForKB(data) {

  const cpu = {
    name: data.cpu.name,
    temperature: stringToRoundedInt(data.cpu.temp.value),
    load: stringToRoundedInt(data.cpu.load.value),
    power: stringToRoundedInt(data.cpu.power.value)
  }

  const ram = {
    name: data.ram.name,
    load: stringToRoundedInt(data.ram.load.value)
  }

  const gpu = {
    name: data.gpu.name,
    temperature: stringToRoundedInt(data.gpu.temp.value),
    load: stringToRoundedInt(data.gpu.load.value),
    vram: stringToRoundedInt(data.gpu.vram.value),
    power: stringToRoundedInt(data.gpu.power?.value)
  }

  return {
    cpu,
    ram,
    gpu
  }
}

/**
 * @param {string} value "34.4 %"|"43.4 °C"|"34.5 W"
 * @returns int 34, 43, 36 
 */
function stringToRoundedInt(value) {
  if (typeof value === 'undefined') {
    return 0
  }
  return Math.round(parseFloat(value))
}

async function send() {
  try {
    const info = await client.formatData()
    const { cpu, ram, gpu } = formatDataForKB(info)

    // const time = new Date()

    const data = [
      // 0, // indicate that is to display pc-info on the keyboard
      cpu.load,
      cpu.temperature,
      cpu.power,
      gpu.load,
      gpu.temperature,
      gpu.power,
      gpu.vram,
      ram.load,
      // time.getFullYear() - 2000,
      // time.getMonth(),
      // time.getDate(),
      // time.getDay(),
      // time.getHours(),
      // time.getMinutes(),
    ]
    sendData(data)
  } catch (e) {
    console.log("Error:", e)
    throw e
  }
}

function start() {
  console.log("Sending data to keyboard...")
  setInterval(send, 1500)
}

start()
