import { getData, reset, title } from './common.js'

const componentName = (text) => {
  return text + reset
}

const componentValue = (text, warning) => {
  if (warning) {
    return `\x1b[91m ${text} ${reset}`
  }
  return text
}

const renderComponent = (component) => {
  process.stdout.write(title(component.title))
  process.stdout.write(reset + '\n')
  component.sensors.forEach((sensor) => {
    renderSensor(sensor)
  })
  process.stdout.write('\n')
}

const renderSensor = (sensor) => {

  const valueFloat = parseFloat(sensor.value)
  const percent = (valueFloat * 100) / sensor.maxValue
  const warning = percent >= 75 && percent < 95
  const danger = percent >= 95
  const severity = danger ? 'danger' : warning ? 'warning' : 'normal'
  const isTemp = sensor.name === 'TEMP'

  process.stdout.write(componentName(sensor.name.padEnd(5, ' ') + ': '))
  process.stdout.write(componentValue(sensor.value.padStart(isTemp ? 9 : 8, ' ')))
  process.stdout.write(` \x1b[31m (${sensor.max}) \n`)
  process.stdout.write(getBar(percent, severity))
  process.stdout.write('\n')
}

const getBar = (percent, severity) => {
  const numBlocks = Math.floor(Math.round(percent) / 2)
  const cursor = numBlocks % 2 === 0 ? '█' : '▌' 
  // const barUsed = "═".repeat(numBlocks)
  // const empty = "═".repeat(100 - numBlocks)
  const barUsed = "█".repeat(numBlocks)
  const empty = " ".repeat(50 - numBlocks)
  const color = severity === 'danger' ? '\x1b[31m' : severity === 'warning' ? '\x1b[33m' : '\x1b[32m'
  return '\x1b[100m' + color + barUsed + cursor + '\x1b[90m' + empty + reset
}

const renderData = async () => {
  const data = await getData()

  process.stdout.cursorTo(0, 0)
  Object.values(data).forEach((component) => {

    const sensors = Object.entries(component).reduce((acc, [key, val]) => {
      process.stdout.clearLine(0)
      if (key !== 'name') {
        acc.push({
          ...val,
          name: key.toUpperCase(),
        })
      }
      return acc
    }, [])

    renderComponent({
      title: component.name,
      sensors,
    })
  })
}

const start = () => {
  setInterval(renderData, 1000)
}


start()