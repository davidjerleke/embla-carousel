import EmblaCarousel from 'embla-carousel'
import { mockTestElements } from '../../../embla-carousel/src/__tests__/mocks'
import Accessibility from '../components/Accessibility'

function setup() {
  const size = { offsetWidth: 100, offsetHeight: 100, offsetTop: 0 }
  const root = mockTestElements({
    containerOffset: { ...size, offsetLeft: 0 },
    slideOffsets: [0, 100, 200].map((offsetLeft) => ({ ...size, offsetLeft })),
    endMargin: { property: 'marginRight', value: 0 }
  })
  const accessibility = Accessibility()
  const api = EmblaCarousel(root, {}, [accessibility])
  return { api, accessibility, slides: api.slideNodes() }
}

describe('updateTabbableSlides', () => {
  test('Updates new buttons only in the requested snaps', () => {
    const { api, accessibility, slides } = setup()
    const second = slides[1].appendChild(document.createElement('button'))
    const third = slides[2].appendChild(document.createElement('button'))

    accessibility.updateTabbableSlides([2])
    expect(second.tabIndex).toBe(0)
    expect(third.tabIndex).toBe(-1)

    accessibility.updateTabbableSlides()
    expect(second.tabIndex).toBe(-1)
    api.goTo(2, true)
    expect(third.hasAttribute('tabindex')).toBe(false)
    api.destroy()
    expect(second.hasAttribute('tabindex')).toBe(false)
  })

  test('Preserves explicit tabindex values across repeated updates', () => {
    const { api, accessibility, slides } = setup()
    const custom = slides[2].appendChild(document.createElement('div'))
    const button = slides[2].appendChild(document.createElement('button'))
    custom.tabIndex = 0
    button.tabIndex = -1

    accessibility.updateTabbableSlides()
    accessibility.updateTabbableSlides([2])
    expect(custom.tabIndex).toBe(-1)
    api.goTo(2, true)
    expect(custom.tabIndex).toBe(0)
    expect(button.tabIndex).toBe(-1)
    api.destroy()
  })

  test('Restores a control moved between two refreshed slides', () => {
    const { api, accessibility, slides } = setup()
    const custom = slides[2].appendChild(document.createElement('div'))
    custom.tabIndex = 0
    accessibility.updateTabbableSlides()
    expect(custom.tabIndex).toBe(-1)

    slides[0].appendChild(custom)
    accessibility.updateTabbableSlides([0, 2])
    expect(custom.tabIndex).toBe(0)
    api.goTo(2, true)
    expect(custom.tabIndex).toBe(-1)
    api.destroy()
    expect(custom.tabIndex).toBe(0)
  })
})
