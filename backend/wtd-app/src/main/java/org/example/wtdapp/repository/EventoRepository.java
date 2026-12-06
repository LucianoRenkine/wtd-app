package org.example.wtdapp.repository;

import org.example.wtdapp.entity.Evento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventoRepository extends JpaRepository<Evento, Long> {
    List<Evento> findAllByOrderByMonthAscDayAscNameAsc();
    boolean existsByName(String name);
}
