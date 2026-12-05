
package com.example.demo.Service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.DAO.SalonServiceDAO;
import com.example.demo.Model.SalonServiceEntity;

@Service
public class SalonService {

    SalonServiceDAO sd;

    public SalonService(SalonServiceDAO sd) {
        this.sd = sd;
    }

    // Add Salon Service
    public SalonServiceEntity addService(SalonServiceEntity s) {

        return sd.addService(s);
    }

    // Get All Salon Services
    public List<SalonServiceEntity> getAllServices() {

        return sd.getAllServices();
    }

    // Get Salon Service By ID
    public SalonServiceEntity getServiceById(Long id) {

        return sd.getServiceById(id);
    }

    // Delete Salon Service
    public String deleteService(Long id) {

        return sd.deleteService(id);
    }

    // Update Salon Service
    public SalonServiceEntity updateService(Long id, SalonServiceEntity s) {

        return sd.updateService(id, s);
    }
}
