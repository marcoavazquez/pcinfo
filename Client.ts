import type { ComponentKey, Preferences, PCInfo, Sensor } from "./types.ts";

class Client {

  private serverUrl: string;
  private preferences: Preferences;

  constructor(serverUrl: string, preferences: Preferences) {
    this.serverUrl = serverUrl;
    this.preferences = preferences;
  }

  /**
   * Gets data from the Libre Hardware Monitor Server
   * @returns Promise<Record<string, any>>
   */
  async fetchData (): Promise<Record<string, any>> {
    let data = null
    let controller = new AbortController()
    try {
      const response = await fetch(`${this.serverUrl}/data.json`, {
        signal: controller.signal
      })
      data = await response.json()
      return data
    } catch (error: any) {
      if (error.name === 'AbortError') {
        return data;
    }
    throw error
  }
  }

  renameData(data: Record<string, any>): Sensor {
    
    if (!data) {
      return {
        name: '',
        value: '',
        min: '',
        max: ''
      } as Sensor
    }

    const filteredData = {
      name: data.Text,
      value: data.Value,
      min: data.Min,
      max: data.Max
    } as Sensor

    if (data.Children && data.Children.length > 0) {
      filteredData.children = data.Children.map((child: Record<string, any>) => this.renameData(child))
    }
    return filteredData
  }

  /**
   * Filters to get only data of CPU, GPU and RAM
   * @returns Promise<PCInfo> 
   */
  async filterData (): Promise<PCInfo> {

    const { Children: [data] } = await this.fetchData()

    return data.Children.reduce((filteredData: PCInfo, child: Record<string, any>) => {

      for (const key of Object.keys(this.preferences)) {

        if (child.Text.toLowerCase() === this.preferences[key as keyof Preferences].name.toLowerCase()) {

          filteredData[key as ComponentKey] = {
            name: child.Text,
          }

          const values = Object.values(this.preferences[key as ComponentKey])
            .map((sensorType) => sensorType instanceof Object ? sensorType.name : null)
            .filter((val) => !!val)

          values.forEach((value: any) => {

            const [parent, childKey] = value.split('.')

            filteredData[key as ComponentKey] = {

              ...filteredData[key as ComponentKey],
              [value]: this.renameData(
                child.Children.find((c: Record<string, any>) => c.Text === parent)
                  ?.Children.find((c: Record<string, any>) => c.Text === childKey)
              ) || null
            }
          })
          break
        }
      }
      return filteredData
    }, {
      cpu: null,
      gpu: null,
      ram: null
    })
  }

  async formatData () {
    const data = await this.filterData() 
    const { cpu, gpu, ram } = this.preferences



      return {
    cpu: {
      name: data.cpu.name,
      temp: {
        ...data.cpu[cpu.temp.name] as Sensor[],
        maxValue: cpu.temp.maxValue
      },
      load: {
        ...data.cpu[cpu.load.name] as Sensor[],
        maxValue: cpu.load.maxValue
      },
      power: {
        ...data.cpu[cpu.power.name] as Sensor[],
        maxValue: cpu.power.maxValue
      },
    },
    ram: {
      name: data.ram.name,
      load: {
        ...data.ram[ram.load.name] as Sensor[],
        maxValue: ram.load.maxValue
      }
    },
    gpu: {
      name: data.gpu.name,
      temp: {
        ...data.gpu[gpu.temp.name] as Sensor[],
        maxValue: gpu.temp.maxValue
      },
      load: {
        ...data.gpu[gpu.load.name] as Sensor[],
        maxValue: gpu.load.maxValue,
      },
      // power: {
      //   ...data.gpu[preferences.gpu.values.find(v => v.includes('Powers'))],
      //   maxValue: 160
      // },
      vram: {
        ...data.gpu[gpu.vram.name] as Sensor[],
        maxValue: gpu.vram.maxValue
      }
    }
  }
  }
}

export default Client
