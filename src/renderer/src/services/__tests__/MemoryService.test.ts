import type { MemoryConfig } from '@renderer/types'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockSetConfig = vi.fn()
const mockGetModel = vi.fn()
const mockGetKnowledgeBaseParams = vi.fn()

let mockMemoryConfig: MemoryConfig

vi.mock('@logger', () => ({
  loggerService: {
    withContext: () => ({
      error: vi.fn(),
      info: vi.fn(),
      warn: vi.fn()
    })
  }
}))

vi.mock('@renderer/hooks/useModel', () => ({
  getModel: (...args: unknown[]) => mockGetModel(...args)
}))

vi.mock('@renderer/store', () => ({
  default: {
    getState: () => ({
      memory: {
        memoryConfig: mockMemoryConfig,
        currentUserId: 'default-user',
        globalMemoryEnabled: false
      }
    })
  }
}))

vi.mock('../KnowledgeService', () => ({
  getKnowledgeBaseParams: (...args: unknown[]) => mockGetKnowledgeBaseParams(...args)
}))

const { default: MemoryService } = await import('../MemoryService')

describe('MemoryService', () => {
  beforeEach(() => {
    mockSetConfig.mockResolvedValue(undefined)
    mockGetModel.mockReset()
    mockGetKnowledgeBaseParams.mockReset()
    mockMemoryConfig = {
      embeddingDimensions: 1536,
      isAutoDimensions: true,
      customFactExtractionPrompt: '',
      customUpdateMemoryPrompt: ''
    }

    vi.stubGlobal('window', {
      api: {
        memory: {
          setConfig: mockSetConfig
        }
      }
    })
  })

  it('skips embedding API client setup when memory embedding model is missing', async () => {
    mockGetModel.mockReturnValue(undefined)

    const service = Object.create(MemoryService.prototype) as InstanceType<typeof MemoryService>

    await service.updateConfig()

    expect(mockGetModel).toHaveBeenCalledWith(undefined, undefined)
    expect(mockGetKnowledgeBaseParams).not.toHaveBeenCalled()
    expect(mockSetConfig).toHaveBeenCalledWith({
      ...mockMemoryConfig,
      embeddingModel: undefined,
      embeddingApiClient: undefined
    })
  })
})
