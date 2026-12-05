
package com.example.demo.DAO;

import java.util.List;

import org.springframework.stereotype.Component;

import com.example.demo.Model.SalonServiceEntity;
import com.example.demo.Repository.SalonServiceRepository;

@Component
public class SalonServiceDAO {

    SalonServiceRepository sr;

    public SalonServiceDAO(SalonServiceRepository sr) {
        this.sr = sr;
    }

    // Add Salon Service
    public SalonServiceEntity addService(SalonServiceEntity s) {

        if (s.getServiceName() == null || s.getServiceName().isBlank()) {
            throw new RuntimeException("Service name is required");
        }

        if (s.getServicePrice() <= 0) {
            throw new RuntimeException("Service price must be greater than zero");
        }

        if (s.getDurationMinutes() <= 0) {
            throw new RuntimeException("Duration must be greater than zero");
        }

        if (s.getIsAvailable() == null) {
            s.setIsAvailable(true);
        }

        return sr.save(s);
    }

    // Get All Salon Services
    public List<SalonServiceEntity> getAllServices() {

        return sr.findAll();
    }

    // Get Salon Service By ID
    public SalonServiceEntity getServiceById(Long id) {

        return sr.findById(id).get();
    }

    // Delete Salon Service
    public String deleteService(Long id) {

        sr.deleteById(id);

        return "Salon service deleted successfully";
    }

    // Update Salon Service
    public SalonServiceEntity updateService(Long id, SalonServiceEntity s) {

        SalonServiceEntity old = sr.findById(id).get();

        if (s.getServiceName() == null || s.getServiceName().isBlank()) {
            throw new RuntimeException("Service name is required");
        }

        if (s.getServicePrice() <= 0) {
            throw new RuntimeException("Service price must be greater than zero");
        }

        if (s.getDurationMinutes() <= 0) {
            throw new RuntimeException("Duration must be greater than zero");
        }

        old.setServiceName(s.getServiceName());
        old.setServiceCategory(s.getServiceCategory());
        old.setSpecialistName(s.getSpecialistName());
        old.setServicePrice(s.getServicePrice());
        old.setDurationMinutes(s.getDurationMinutes());
        old.setGenderCategory(s.getGenderCategory());
        old.setIsAvailable(s.getIsAvailable());

        return sr.save(old);
    }
}
