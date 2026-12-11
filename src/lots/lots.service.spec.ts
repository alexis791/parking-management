import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

import { LotsService } from './lots.service';
import { ParkingLot } from './entities/parking-lot.entity';
import { ParkingSpace } from './entities/parking-space.entity';
import { ParkingSession } from '../sessions/entities/parking-session.entity';
import { NotFoundException } from '@nestjs/common';

describe('LotsService', () => {
  let service: LotsService;

  const lotsRepository = {
    find: jest.fn(),
    findOneBy: jest.fn(),
  };
  const spacesRepository = {
    countBy: jest.fn(),
  };
  const sessionsRepository = {
    countBy: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module = await Test.createTestingModule({
      providers: [
        LotsService,
        {
          provide: getRepositoryToken(ParkingLot),
          useValue: lotsRepository,
        },
        {
          provide: getRepositoryToken(ParkingSpace),
          useValue: spacesRepository,
        },
        {
          provide: getRepositoryToken(ParkingSession),
          useValue: sessionsRepository,
        },
      ],
    }).compile();

    service = module.get(LotsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('returns lots without internal fields', async () => {
    // Arrange

    const lots: ParkingLot[] = [
      {
        id: 1,
        name: 'Sun mall',
        address: 'Av. tecnologico 33',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    lotsRepository.find.mockResolvedValue(lots);

    const expectedResult = [
      {
        id: 1,
        name: 'Sun mall',
        address: 'Av. tecnologico 33',
        isActive: true,
      },
    ];

    // Act
    const result = await service.findAll();

    // Assert
    expect(result).toEqual(expectedResult);
  });

  it('requests lots ordered by id', async () => {
    // Arrange: find debe devolver algo, aunque sea []
    lotsRepository.find.mockResolvedValue([]);

    // Act: llamar a findAll
    await service.findAll();

    // Assert: toHaveBeenCalledWith(...)
    expect(lotsRepository.find).toHaveBeenCalledWith({ order: { id: 'ASC' } });
    expect(lotsRepository.find).toHaveBeenCalledTimes(1);
  });

  it('throws NotFoundException when the lot does not exist', async () => {
    // Arrange: findOneBy devuelve null (la DB no encontró nada)
    lotsRepository.findOneBy.mockResolvedValue(null);

    // Act + Assert (van juntos con errores)
    await expect(service.getAvailability(99)).rejects.toThrow(
      NotFoundException,
    );
    expect(spacesRepository.countBy).not.toHaveBeenCalled();
    expect(sessionsRepository.countBy).not.toHaveBeenCalled();
  });

  it('returns availability for an active lot', async () => {
    // Arrange

    const lot: ParkingLot = {
      id: 1,
      name: 'Sun mall',
      address: 'Av. tecnologico 33',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    lotsRepository.findOneBy.mockResolvedValue(lot);

    spacesRepository.countBy.mockResolvedValue(10);
    sessionsRepository.countBy.mockResolvedValue(3);

    // Act
    const result = await service.getAvailability(1);

    // Assert
    expect(result).toEqual({
      lotName: 'Sun mall',
      capacity: 10,
      available: 7,
      occupied: 3,
    });
  });
});
