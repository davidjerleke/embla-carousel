import EmblaCarousel, { EmblaCarouselType } from 'embla-carousel'
import AutoHeight from '../components/AutoHeight'

type ResizeCallbackType = (entries: MockResizeEntryType[]) => void
type MockResizeEntryType = Pick<ResizeObserverEntry, 'target'>
type TestElementOffsetType = {
  offsetLeft: number
  offsetTop: number
  offsetWidth: number
  offsetHeight: number
}

let nextFrameId = 1
let pendingFrames = new Map<number, FrameRequestCallback>()

const requestAnimationFrameMock = jest.fn((callback: FrameRequestCallback) => {
  const id = nextFrameId++
  pendingFrames.set(id, callback)
  return id
})

const cancelAnimationFrameMock = jest.fn((id: number) => {
  pendingFrames.delete(id)
})

function runPendingAnimationFrames(): void {
  const frames = pendingFrames
  pendingFrames = new Map()
  frames.forEach((frame) => frame(1))
}

function resetAnimationFrames(): void {
  pendingFrames = new Map()
  nextFrameId = 1
  requestAnimationFrameMock.mockClear()
  cancelAnimationFrameMock.mockClear()
}

let resizeObserverCallback: ResizeCallbackType | null = null

const resizeObserverMock = jest
  .fn()
  .mockImplementation((callback: ResizeCallbackType) => ({
    observe: jest.fn(() => {
      resizeObserverCallback = callback
    }),
    unobserve: jest.fn(),
    disconnect: jest.fn()
  }))

function triggerResizeObserver(entries: MockResizeEntryType[]): void {
  if (resizeObserverCallback) resizeObserverCallback(entries)
}

Object.defineProperty(window, 'requestAnimationFrame', {
  value: requestAnimationFrameMock,
  writable: true
})

Object.defineProperty(window, 'cancelAnimationFrame', {
  value: cancelAnimationFrameMock,
  writable: true
})

Object.defineProperty(window, 'ResizeObserver', {
  value: resizeObserverMock,
  writable: true
})

Object.defineProperty(window, 'IntersectionObserver', {
  value: jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn()
  })),
  writable: true
})

Object.defineProperty(window, 'MutationObserver', {
  value: jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn()
  })),
  writable: true
})

Object.defineProperty(window, 'matchMedia', {
  value: jest.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn()
  })),
  writable: true
})

function mockElementOffsets(
  node: HTMLElement,
  offsets: TestElementOffsetType
): void {
  const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = offsets

  Object.defineProperty(node, 'offsetLeft', {
    value: offsetLeft,
    configurable: true
  })
  Object.defineProperty(node, 'offsetTop', {
    value: offsetTop,
    configurable: true
  })
  Object.defineProperty(node, 'offsetWidth', {
    value: offsetWidth,
    configurable: true
  })
  Object.defineProperty(node, 'offsetHeight', {
    value: offsetHeight,
    configurable: true
  })
}

function setElementHeight(node: HTMLElement, height: number): void {
  Object.defineProperty(node, 'offsetHeight', {
    value: height,
    configurable: true
  })
}

function createCarousel(): EmblaCarouselType {
  const rootNode = document.createElement('div')
  const containerNode = document.createElement('div')
  const containerOffset = {
    offsetLeft: 0,
    offsetTop: 0,
    offsetWidth: 800,
    offsetHeight: 190
  }

  rootNode.appendChild(containerNode)
  mockElementOffsets(rootNode, containerOffset)
  mockElementOffsets(containerNode, containerOffset)

  for (let index = 0; index < 3; index += 1) {
    const slideNode = document.createElement('div')
    mockElementOffsets(slideNode, {
      offsetLeft: index * 800,
      offsetTop: 0,
      offsetWidth: 800,
      offsetHeight: 190
    })
    containerNode.appendChild(slideNode)
  }

  const lastSlide = <HTMLElement>containerNode.lastElementChild
  lastSlide.style.marginRight = '0px'

  const emblaApi = EmblaCarousel(rootNode, {}, [AutoHeight()])
  runPendingAnimationFrames()
  return emblaApi
}

describe('➡️  AutoHeight', () => {
  beforeEach(() => {
    resizeObserverCallback = null
    resetAnimationFrames()
  })

  test('Does not reInit synchronously inside the ResizeObserver callback when a slide height changes', () => {
    const emblaApi = createCarousel()
    const firstSlide = emblaApi.slideNodes()[0]
    const reInit = jest.spyOn(emblaApi, 'reInit')

    setElementHeight(firstSlide, 260)
    triggerResizeObserver([{ target: firstSlide }])

    expect(reInit).toHaveBeenCalledTimes(0)

    runPendingAnimationFrames()

    expect(reInit).toHaveBeenCalledTimes(1)
    expect(emblaApi.rootNode().style.height).toBe('260px')
  })

  test('Coalesces multiple resize notifications into a single reInit', () => {
    const emblaApi = createCarousel()
    const firstSlide = emblaApi.slideNodes()[0]
    const reInit = jest.spyOn(emblaApi, 'reInit')

    requestAnimationFrameMock.mockClear()
    setElementHeight(firstSlide, 260)
    triggerResizeObserver([{ target: firstSlide }])
    triggerResizeObserver([{ target: firstSlide }])

    expect(reInit).toHaveBeenCalledTimes(0)
    expect(requestAnimationFrameMock).toHaveBeenCalledTimes(1)

    runPendingAnimationFrames()

    expect(reInit).toHaveBeenCalledTimes(1)
  })

  test('Cancels a pending reInit when the carousel is destroyed before the frame runs', () => {
    const emblaApi = createCarousel()
    const firstSlide = emblaApi.slideNodes()[0]
    const reInit = jest.spyOn(emblaApi, 'reInit')

    cancelAnimationFrameMock.mockClear()
    setElementHeight(firstSlide, 260)
    triggerResizeObserver([{ target: firstSlide }])

    expect(reInit).toHaveBeenCalledTimes(0)

    emblaApi.destroy()
    runPendingAnimationFrames()

    expect(cancelAnimationFrameMock).toHaveBeenCalled()
    expect(reInit).toHaveBeenCalledTimes(0)
  })
})
