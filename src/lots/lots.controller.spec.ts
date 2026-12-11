import { Test } from '@nestjs/testing';
import { LotsController } from './lots.controller';
import { LotsService } from './lots.service';

describe('LotsController', () => {
  let controller: LotsController;

  const mockLotsService = {
    findAll: jest.fn(),
    getAvailability: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module = await Test.createTestingModule({
      controllers: [LotsController],
      providers: [{ provide: LotsService, useValue: mockLotsService }],
    }).compile();

    controller = module.get(LotsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('returns the lots from the service', async () => {
    // Arrange
    const mockLots = [
      {
        id: 1,
        name: 'Sun Mall',
        address: 'Av. Tecnologico 33',
        isActive: true,
      },
    ];

    mockLotsService.findAll.mockResolvedValue(mockLots);

    // Act
    const result = await controller.findAll();

    // Assert
    expect(result).toEqual(mockLots);
  });

  it('passes the id to the service and returns its result', async () => {
    // Arrange

    const mockLot = {
      lotName: 'Sun mall',
      capacity: 10,
      available: 7,
      occupied: 3,
    };

    mockLotsService.getAvailability.mockResolvedValue(mockLot);

    // Act
    const result = await controller.getAvailability(1);

    // Assert
    expect(mockLotsService.getAvailability).toBeCalledWith(1);
    expect(result).toEqual(mockLot);
  });
});
