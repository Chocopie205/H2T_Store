package com.h2t.store.repository;

import com.h2t.store.entity.UserVoucher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserVoucherRepository extends JpaRepository<UserVoucher, Long> {

    @Query("SELECT uv FROM UserVoucher uv JOIN FETCH uv.voucher WHERE uv.user.id = :userId")
    List<UserVoucher> findByUserId(@Param("userId") Long userId);

    @Query("SELECT uv FROM UserVoucher uv JOIN FETCH uv.voucher WHERE uv.user.id = :userId AND uv.usedAt IS NULL")
    List<UserVoucher> findByUserIdAndUsedAtIsNull(@Param("userId") Long userId);

    @Query("SELECT uv FROM UserVoucher uv JOIN FETCH uv.voucher WHERE uv.user.id = :userId AND UPPER(uv.voucher.code) = UPPER(:code)")
    Optional<UserVoucher> findByUserIdAndVoucherCode(@Param("userId") Long userId, @Param("code") String code);

    @Query("SELECT CASE WHEN COUNT(uv) > 0 THEN true ELSE false END FROM UserVoucher uv WHERE uv.user.id = :userId AND uv.voucher.id = :voucherId")
    boolean existsByUserIdAndVoucherId(@Param("userId") Long userId, @Param("voucherId") Long voucherId);

    @Query("SELECT CASE WHEN COUNT(uv) > 0 THEN true ELSE false END FROM UserVoucher uv WHERE uv.user.id = :userId AND UPPER(uv.voucher.code) = UPPER(:code)")
    boolean existsByUserIdAndVoucherCode(@Param("userId") Long userId, @Param("code") String code);

    @Query("SELECT CASE WHEN COUNT(uv) > 0 THEN true ELSE false END FROM UserVoucher uv WHERE uv.user.id = :userId AND UPPER(uv.voucher.code) = UPPER(:code) AND uv.usedAt IS NOT NULL")
    boolean isVoucherCodeUsedByUser(@Param("userId") Long userId, @Param("code") String code);

    @Modifying
    @Query("DELETE FROM UserVoucher uv WHERE uv.user.id = :userId")
    void deleteByUserId(@Param("userId") Long userId);
}
