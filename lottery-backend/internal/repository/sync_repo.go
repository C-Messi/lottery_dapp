package repository

import (
	"lottery-backend/internal/model"
	"time"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

// SyncRepository 同步状态数据访问
type SyncRepository struct {
	db *gorm.DB
}

// NewSyncRepository 创建同步状态仓库
func NewSyncRepository(db *gorm.DB) *SyncRepository {
	return &SyncRepository{db: db}
}

// GetSyncState 获取同步状态
func (r *SyncRepository) GetSyncState(key string) (*model.SyncState, error) {
	var state model.SyncState
	err := r.db.Where("key = ?", key).First(&state).Error
	if err == gorm.ErrRecordNotFound {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &state, nil
}

// UpdateSyncState 更新同步状态
func (r *SyncRepository) UpdateSyncState(key string, blockNumber uint64, txHash string) error {
	state := model.SyncState{
		Key:             key,
		LastBlockNumber: blockNumber,
		LastTxHash:      txHash,
		UpdatedAt:       time.Now(),
	}

	return r.db.Clauses(clause.OnConflict{
		Columns:   []clause.Column{{Name: "key"}},
		DoUpdates: clause.AssignmentColumns([]string{"last_block_number", "last_tx_hash", "updated_at"}),
	}).Create(&state).Error
}
