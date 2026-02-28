export interface Sensor {
  name: string
  maxValue?: string
  value: string
  min: string
  max: string
  children?: Sensor[]
}

export interface Component {
  name: string  
  [key: string]: Sensor[] | string
}

export type ComponentKey = 'cpu' | 'gpu' | 'ram'
type sensorType = 'power' | 'load' | 'temp' | 'vram'

export type PCInfo = Record<ComponentKey, Component> 

export type Preferences = Record<ComponentKey, {
  name: string
} & {
  [K in sensorType]: Record<'name'|'maxValue', string|number>
}>
