const cpu = {
  name: "AMD Ryzen 7 5800X",
  component: 'cpu',
  sensors: [
      {
        name: 'Temperatures.CCD1 (Tdie)',
        maxValue: 90
      },
      {
        name: 'Powers.Package',
        maxValue: 110,
      },
      {
        name: 'Load.CPU Total',
        maxValue: 100,
      }
  ],
  
}
const ram = {
  name: "Generic Memory",
  component: 'ram',
  sensors: [
      {
        name: 'Load.Memory',
        maxValue: 100,
      }
  ],
}
const gpu = {
  name: "NVIDIA GeForce RTX 2060",
  component: 'gpu',
  sensors: [
      {
        name: 'Temperatures.GPU Core',
        maxValue: 100,
      },
    // Powers: [
    //   {
    //     name: 'GPU Power',
    //     maxValue: 160,
    //   }
    // ],
      {
        name: 'Load.GPU Core',
        maxValue: 100
      }, {
        name: 'Load.GPU Memory',
        maxValue: 100
      }
    ],
}

const components = [cpu, ram, gpu]

let fetchingData = false

const fetchData = async function () {
  fetchingData = true
  try {
    const data = (await fetch('/data')).json()
    fetchingData = false
    return data
  } catch (e) {
    setTimeout(() => {
      fetchingData = false
    }, 1000)
  }
}

function filterData (data) {
  return components.map(function (component) {
    const compData = data[component.component]
    const sensorsInfo = component.sensors.map(function (sensor) {
      const sensorData = compData[sensor.name]
      return {
        name: sensor.name,
        maxValue: sensor.maxValue,
        values: sensorData,
      }
    })
    return {
      name: component.name,
      values: sensorsInfo
    }
  })
}

async function updateData() {
  const data = await fetchData() 
  const filteredData = filterData(data)
  filteredData.forEach(function (componentData) {
    componentData.values.forEach(function (sensorData) {
      const id = toSlug(sensorData.name)
      const min = sensorData.values.min
      const max = sensorData.values.max
      const value = sensorData.values.value
      const maxValue = sensorData.maxValue

      const sensor = document.querySelector('#' + id)
      sensor.querySelector('.component-sensor-value').textContent = value
      sensor.querySelector('.component-sensor-min').textContent = min
      sensor.querySelector('.component-sensor-max').textContent = max

      if (typeof updateCallback === 'function') {
        updateCallback({ sensor, min, max, value, maxValue })
      }
    })
  })
}

function updateSensor(sensor, value) {
  sensor.textContent = value
}

function setHistoryValues(history, newValue) {
  history.forEach(function (el, idx) {
    if (idx < history.length - 1) {
      el.style.height = history[idx + 1].style.height
    } else {
      el.style.height = newValue + '%'
    }
  })
}

///

function createElementWithClassName(className) {
  const el = document.createElement('div')
  el.className = className
  return el
}

function toSlug(text) {
  return text
    .replace(/\(|\)|\.| |\//g, '')
    .toLowerCase()
}

function loadTheme(themeNumber) {
  const headTag = document.querySelector('head')

  const jsTag = document.createElement('script')
  jsTag.src = 'js/theme' + themeNumber + '.js'

  const cssTag = document.createElement('link')
  cssTag.href = 'css/theme' + themeNumber + '.css'
  cssTag.rel = 'stylesheet'

  headTag.appendChild(jsTag)
  headTag.appendChild(cssTag)
}

window.addEventListener('load', async function () {

  const mainElement = document.querySelector('main')
  const themeSelect = document.querySelector('#theme-selector')
  const btnMenu = document.querySelector('#btn-menu')
  const menu = document.querySelector('#menu')
  const refreshInput = document.querySelector('#refresh-range-input')
  const refreshValue = document.querySelector('#refresh-range-value')

  const urlParams = new URLSearchParams(window.location.search)
  const theme = urlParams.get('theme') || 1
  const refreshTime = urlParams.get('refresh') || 1
  
  loadTheme(theme)
  themeSelect.value = theme

  refreshInput.value = refreshTime
  refreshValue.textContent = refreshTime

  const data = await fetchData()
  const filteredData = filterData(data)

  const elements = filteredData.map(function (componentData) {
    const sensors = componentData.values.map(function (sensorData) {
      return createSensor(sensorData.name, sensorData.values, sensorData.maxValue)
    })

    const compoment = createComponent(componentData.name, sensors)

    return compoment
  })

  elements.forEach(function (el) {
    mainElement.appendChild(el)
  })

  setInterval(function () {
    if (!fetchingData) {
      updateData()
    } else {
      console.log('bussy...')
    }
  }, refreshTime * 1000)

  btnMenu.addEventListener('click', function () {
    menu.classList.toggle('show')
  })

  themeSelect.addEventListener('change', function (e) {
    const val = e.target.value
    const params = new URLSearchParams({
      theme: val,
      refresh: refreshTime
    })
    window.location.href = '?' + params.toString() 
  })

  refreshInput.addEventListener('change', function (e) {
    const params = new URLSearchParams({
      theme: theme,
      refresh: e.target.value
    })
    window.location.href = '?' + params.toString()
  })
})

